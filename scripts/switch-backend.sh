#!/usr/bin/env bash
# Chuyển frontend vngoweb (Cloudflare Pages project "webchoviet") giữa backend chính (VPS)
# và backend dự phòng (Render). Dùng khi VPS sập (failover) hoặc khi VPS sống lại (failback).
#
#   bash scripts/switch-backend.sh render   # VPS sập → chuyển sang Render
#   bash scripts/switch-backend.sh vps      # VPS ổn lại → chuyển về VPS
#
# Script làm: (1) kiểm tra backend đích còn sống (đánh thức Render Free nếu đang ngủ),
# (2) đổi env VITE_API_URL + BACKEND_ORIGIN trên Cloudflare Pages, (3) build lại frontend
# từ nhánh main và chờ deploy xong. Các bước PHẢI làm tay được in ra ở cuối.
#
# Cần Cloudflare API token có quyền "Account → Cloudflare Pages → Edit", đặt trong biến
# CF_API_TOKEN hoặc file ~/.cloudflare-token (KHÔNG commit token vào repo).
set -euo pipefail

ACCOUNT_ID="7af7eb4db4e93d16c9bdef8d4b049a3a"
PROJECT="webchoviet"
VPS_ORIGIN="https://api.vngoweb.com"
RENDER_ORIGIN="https://webchoviet-server.onrender.com"

target="${1:-}"
case "$target" in
  vps)    ORIGIN="$VPS_ORIGIN" ;;
  render) ORIGIN="$RENDER_ORIGIN" ;;
  *) echo "Cách dùng: bash $0 vps|render"; exit 1 ;;
esac

TOKEN="${CF_API_TOKEN:-}"
if [ -z "$TOKEN" ] && [ -f "$HOME/.cloudflare-token" ]; then
  TOKEN="$(tr -d '\r\n ' < "$HOME/.cloudflare-token")"
fi
[ -n "$TOKEN" ] || { echo "Thiếu Cloudflare token (CF_API_TOKEN hoặc ~/.cloudflare-token)"; exit 1; }

PY="$(command -v python3 || command -v python)"
export PYTHONIOENCODING=utf-8   # Python trên Windows mặc định cp1252 → lỗi khi in tiếng Việt
API="https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/pages/projects/$PROJECT"
auth=(-H "Authorization: Bearer $TOKEN")

echo "==> [1/3] Kiểm tra $ORIGIN/health (Render Free có thể mất ~60s để thức dậy)..."
ok=""
for _ in $(seq 1 24); do
  if curl -fsS -m 10 "$ORIGIN/health" >/dev/null 2>&1; then ok=1; break; fi
  sleep 5
done
if [ -z "$ok" ]; then
  echo "!! $ORIGIN không phản hồi sau 2 phút — KHÔNG chuyển (chuyển sang backend chết chỉ làm tệ hơn)."
  exit 1
fi
echo "    OK, backend đích đang sống."

echo "==> [2/3] Đổi VITE_API_URL=$ORIGIN/api/v1 và BACKEND_ORIGIN=$ORIGIN trên Cloudflare Pages..."
body=$(printf '{"deployment_configs":{"production":{"env_vars":{"VITE_API_URL":{"type":"plain_text","value":"%s/api/v1"},"BACKEND_ORIGIN":{"type":"plain_text","value":"%s"}}},"preview":{"env_vars":{"VITE_API_URL":{"type":"plain_text","value":"%s/api/v1"},"BACKEND_ORIGIN":{"type":"plain_text","value":"%s"}}}}}' "$ORIGIN" "$ORIGIN" "$ORIGIN" "$ORIGIN")
curl -fsS -X PATCH "$API" "${auth[@]}" -H "Content-Type: application/json" --data "$body" \
  | "$PY" -c "import sys,json; d=json.load(sys.stdin); assert d['success'], d['errors']; print('    Đã cập nhật env.')"

echo "==> [3/3] Build lại frontend từ nhánh main..."
dep_id=$(curl -fsS -X POST "$API/deployments" "${auth[@]}" -F "branch=main" \
  | "$PY" -c "import sys,json; d=json.load(sys.stdin); assert d['success'], d['errors']; print(d['result']['id'])")
for _ in $(seq 1 60); do
  stage=$(curl -fsS "$API/deployments/$dep_id" "${auth[@]}" \
    | "$PY" -c "import sys,json; s=json.load(sys.stdin)['result']['latest_stage']; print(s['name']+'/'+s['status'])")
  echo "    $stage"
  case "$stage" in
    deploy/success) break ;;
    */failure|*/canceled) echo "!! Deploy thất bại — xem Cloudflare Pages dashboard."; exit 1 ;;
  esac
  sleep 10
done

echo
echo "XONG: frontend vngoweb.com giờ gọi $ORIGIN/api/v1"
echo
echo "Việc PHẢI làm tay tiếp theo:"
if [ "$target" = "render" ]; then
  echo "  Render → Environment, đặt 2 biến rồi Save (Render tự deploy lại):"
  echo "    CRON_ENABLED=true"
  echo "    PAYOS_WEBHOOK_URL=$RENDER_ORIGIN/api/v1/billing/webhook   (Render tự đăng ký webhook PayOS khi khởi động)"
  echo "  Khi VPS sống lại: chạy 'bash $0 vps'."
else
  echo "  Render → Environment: CRON_ENABLED=false và XOÁ biến PAYOS_WEBHOOK_URL (Render quay về standby)."
  echo "  Webhook PayOS: VPS tự đăng ký lại mỗi lần khởi động. Nếu VPS không restart, chạy:"
  echo "    ssh -p 24700 deploy@103.57.220.28 pm2 restart vngoweb-api"
fi
