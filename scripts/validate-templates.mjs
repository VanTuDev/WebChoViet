#!/usr/bin/env node
/**
 * ─── Template Validator ────────────────────────────────────────────────────────
 *
 * Kiểm tra MỌI template đã convert (có index.tsx) trong src/data/Template/
 * tuân thủ bộ quy tắc chất lượng — xem .claude/skills/template-rules/SKILL.md
 * (repo root) để hiểu lý do từng quy tắc.
 *
 * Chạy:  node scripts/validate-templates.mjs
 * Exit 0 = tất cả đạt · Exit 1 = có lỗi (ERROR). WARN không chặn.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATE_DIR = join(ROOT, 'src', 'data', 'Template');
const CATEGORIES_DIR = join(ROOT, 'src', 'data', 'templates', 'categories');

const REQUIRED_LANGS = ['vi', 'en', 'zh', 'ko'];

/**
 * Section bắt buộc theo category — mảng con = "một trong các key này phải có".
 * Lý do: template ẩm thực mà không có menu, gym không có gói tập... là thiếu
 * phần cốt lõi người mua template mong đợi.
 */
const REQUIRED_SECTIONS = {
  coffee: [['menu', 'menuSection', 'drinks']],
  restaurant: [['menu', 'menuSection']],
  gym: [['programs', 'membership']],
  spa: [['services']],
  wedding: [['events', 'timeline'], ['rsvp']],
};

let errors = 0;
let warnings = 0;

function err(tpl, msg) {
  errors++;
  console.log(`  ✗ ERROR  [${tpl}] ${msg}`);
}
function warn(tpl, msg) {
  warnings++;
  console.log(`  ⚠ WARN   [${tpl}] ${msg}`);
}

/** So sánh cấu trúc key sâu — trả danh sách khác biệt giữa 2 object (base = vi). */
function diffKeyStructure(base, other, path = '') {
  const diffs = [];
  if (Array.isArray(base)) {
    if (!Array.isArray(other)) return [`${path}: vi là mảng, bản dịch không phải mảng`];
    if (base.length !== other.length) diffs.push(`${path}: mảng lệch độ dài (vi=${base.length}, dịch=${other.length})`);
    const n = Math.min(base.length, other.length);
    for (let i = 0; i < n; i++) diffs.push(...diffKeyStructure(base[i], other[i], `${path}[${i}]`));
    return diffs;
  }
  if (base !== null && typeof base === 'object') {
    if (other === null || typeof other !== 'object' || Array.isArray(other)) {
      return [`${path}: vi là object, bản dịch không phải object`];
    }
    for (const k of Object.keys(base)) {
      const p = path ? `${path}.${k}` : k;
      if (!(k in other)) diffs.push(`${p}: thiếu trong bản dịch`);
      else diffs.push(...diffKeyStructure(base[k], other[k], p));
    }
    for (const k of Object.keys(other)) {
      if (!(k in base)) diffs.push(`${path ? `${path}.` : ''}${k}: thừa so với vi.json`);
    }
    return diffs;
  }
  return diffs;
}

function hasKeyDeep(obj, keyName) {
  if (Array.isArray(obj)) return obj.some(v => hasKeyDeep(v, keyName));
  if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).some(k => k === keyName || hasKeyDeep(obj[k], keyName));
  }
  return false;
}

// ── Đọc nội dung các file category registry (để check template đã đăng ký) ──────
const categoryFileContents = {};
for (const f of readdirSync(CATEGORIES_DIR)) {
  if (f.endsWith('.ts')) categoryFileContents[f.replace(/\.ts$/, '')] = readFileSync(join(CATEGORIES_DIR, f), 'utf8');
}

// ── Quét từng template ───────────────────────────────────────────────────────────
console.log('── Kiểm tra template theo bộ quy tắc ──────────────────────────────\n');

const unconverted = [];

/** Mọi id="..." khai báo trong _shared (section dùng chung như #booking-request) — để không báo oan link header */
const sharedIds = new Set();
(function collectSharedIds(dir) {
  for (const f of readdirSync(dir)) {
    const full = join(dir, f);
    if (statSync(full).isDirectory()) collectSharedIds(full);
    else if (/\.tsx$/.test(f)) {
      for (const m of readFileSync(full, 'utf8').matchAll(/\bid=(?:"([\w-]+)"|\{'([\w-]+)'\})/g)) sharedIds.add(m[1] ?? m[2]);
    }
  }
})(join(TEMPLATE_DIR, '_shared'));

for (const category of readdirSync(TEMPLATE_DIR)) {
  const catPath = join(TEMPLATE_DIR, category);
  if (!statSync(catPath).isDirectory() || category.startsWith('_')) continue;

  for (const name of readdirSync(catPath)) {
    const tplPath = join(catPath, name);
    if (!statSync(tplPath).isDirectory()) continue;
    const tpl = `${category}/${name}`;
    const tsxPath = join(tplPath, 'index.tsx');

    if (!existsSync(tsxPath)) {
      unconverted.push(tpl);
      continue;
    }

    const tsx = readFileSync(tsxPath, 'utf8');

    // 1. i18n đủ 4 ngôn ngữ, vi.json là schema gốc
    const i18nDir = join(tplPath, 'i18n');
    let viJson = null;
    if (!existsSync(join(i18nDir, 'vi.json'))) {
      err(tpl, 'thiếu i18n/vi.json (schema gốc của template)');
    } else {
      viJson = JSON.parse(readFileSync(join(i18nDir, 'vi.json'), 'utf8'));
    }
    for (const lang of REQUIRED_LANGS) {
      const p = join(i18nDir, `${lang}.json`);
      if (!existsSync(p)) {
        err(tpl, `thiếu i18n/${lang}.json — mọi template phải đủ 4 ngôn ngữ vi/en/zh/ko`);
        continue;
      }
      if (lang !== 'vi' && viJson) {
        const other = JSON.parse(readFileSync(p, 'utf8'));
        const diffs = diffKeyStructure(viJson, other);
        for (const d of diffs.slice(0, 5)) err(tpl, `i18n/${lang}.json lệch cấu trúc: ${d}`);
        if (diffs.length > 5) err(tpl, `i18n/${lang}.json còn ${diffs.length - 5} lệch cấu trúc khác`);
      }
    }

    // 2. Google Maps: key mapUrl trong vi.json + iframe render thật trong tsx
    if (viJson && !hasKeyDeep(viJson, 'mapUrl')) {
      err(tpl, 'vi.json không có key "mapUrl" — mọi template phải cho user nhúng Google Maps');
    }
    if (!tsx.includes('<iframe')) {
      err(tpl, 'index.tsx không render <iframe> nào — mapUrl phải được nhúng thành bản đồ thật');
    } else {
      if (!tsx.includes('toGoogleMapsEmbedUrl')) {
        err(tpl, 'iframe không dùng toGoogleMapsEmbedUrl (utils/googleMaps) — bắt buộc để chuẩn hoá URL');
      }
      if (!tsx.includes('loading="lazy"')) warn(tpl, 'iframe bản đồ nên có loading="lazy"');
      if (!/title=/.test(tsx)) warn(tpl, 'iframe bản đồ nên có title (accessibility)');
    }

    // 3. Section bắt buộc theo category
    const required = REQUIRED_SECTIONS[category] ?? [];
    if (viJson) {
      for (const group of required) {
        if (!group.some(k => k in viJson)) {
          err(tpl, `vi.json thiếu section bắt buộc của category "${category}": cần một trong [${group.join(', ')}]`);
        }
      }
    }

    // 4. Ngôn ngữ phải theo prop — không giữ bug useState(initialLang) cũ
    if (tsx.includes('initialLang')) {
      err(tpl, 'còn pattern "initialLang" — lang phải lấy từ prop (hoặc useTemplateLang) để LanguageSwitcher hoạt động');
    }
    if (!/\blang\b/.test(tsx) || !(tsx.includes('useTemplateLang(') || /\{\s*lang\s*=\s*'vi'/.test(tsx) || /\{\s*lang:\s*propLang/.test(tsx))) {
      err(tpl, 'index.tsx không nhận prop lang đúng chuẩn (destructure `{ lang = \'vi\' }` hoặc dùng useTemplateLang)');
    }

    // 5. Icon: cả emoji lẫn Material Symbols đều được (index.html có load font
    //    Material Symbols Outlined) — không cần check gì thêm ở đây.

    // 6. Inline-edit & analytics attributes (khuyến nghị)
    const dataFieldCount = (tsx.match(/data-field=/g) ?? []).length;
    const dataSectionCount = (tsx.match(/data-section=/g) ?? []).length;
    if (dataFieldCount < 5) warn(tpl, `chỉ có ${dataFieldCount} data-field — nên đánh dấu ≥5 field để inline-edit hoạt động tốt`);
    if (dataSectionCount < 3) warn(tpl, `chỉ có ${dataSectionCount} data-section — nên đánh dấu ≥3 section`);
    if (!tsx.includes('data-track')) warn(tpl, 'không có data-track nào — CTA (gọi điện/đặt bàn/zalo) nên gắn để analytics đếm chuyển đổi');

    // 7. Đã đăng ký trong registry (categories/<category>.ts) + id viết thường
    const catFile = categoryFileContents[category];
    if (!catFile) {
      err(tpl, `không tìm thấy file categories/${category}.ts trong registry`);
    } else if (!catFile.includes(`/${category}/${name}/`)) {
      err(tpl, `chưa được đăng ký trong categories/${category}.ts (thiếu entry TemplateDefinition)`);
    } else {
      // id phải viết thường: TEMPLATE_SCREEN_BY_ID map screen.png theo tên thư mục
      // lowercase — id lệch case từng làm mất hiệu ứng hover-cuộn ở dentalClinic.
      const importIdx = catFile.indexOf(`/${category}/${name}/index`);
      const before = catFile.slice(0, importIdx);
      const idMatches = [...before.matchAll(/id:\s*'([^']+)'/g)];
      const lastId = idMatches.length ? idMatches.at(-1)[1] : null;
      if (lastId && lastId !== lastId.toLowerCase()) {
        // WARN chứ không ERROR: id đã publish có thể đang được site khách hàng
        // tham chiếu (customData/site.templateId lưu trong DB) — KHÔNG tự đổi id
        // template đã tồn tại, chỉ áp dụng viết thường cho template MỚI tạo.
        warn(tpl, `id '${lastId}' trong categories/${category}.ts có chữ hoa — template MỚI nên đặt kebab-case viết thường (vd '${lastId.toLowerCase()}'); nếu template đã publish thì KHÔNG tự đổi id (có thể đang được site khách tham chiếu)`);
      }
      // Schema (data/templates/schemas.ts) + screenshot tra theo tên thư mục lowercase
      // → id lệch tên thư mục thì Template Editor nhận schema rỗng.
      if (lastId && lastId.toLowerCase() !== name.toLowerCase()) {
        err(tpl, `id '${lastId}' không khớp tên thư mục '${name}' — schema vi.json và screenshot tra theo tên thư mục viết thường`);
      }
    }

    // 9. screen.webp (bản nhẹ cho carousel/Marketplace) phải mới hơn screen.png
    const screenPng = join(tplPath, 'screen.png');
    const screenWebp = join(tplPath, 'screen.webp');
    if (existsSync(screenPng) && (!existsSync(screenWebp) || statSync(screenWebp).mtimeMs < statSync(screenPng).mtimeMs)) {
      warn(tpl, 'screen.webp thiếu hoặc cũ hơn screen.png — chạy `python scripts/optimize-images.py` (trang chủ đang phải tải screen.png gốc, nặng)');
    }

    // 8. Hiệu ứng cuộn (Reveal) — mọi template phải dùng _shared/Reveal
    if (!tsx.includes('_shared/Reveal')) {
      warn(tpl, 'chưa dùng component Reveal (_shared/Reveal) để tạo hiệu ứng xuất hiện khi cuộn — xem mục 8 trong SKILL.md');
    }

    // 10. Header điều hướng #section — scrollspy tự gắn aria-current (xem mục 10 trong SKILL.md)
    {
      // (a) Không hardcode "active" cho 1 mục cố định: trong 1 dãy link `<a href="#id">` liền nhau,
      //     nếu đúng 1 link mang style nhấn mạnh mà các link kia không có → đó là "active giả".
      const items = [];
      tsx.split(/\r?\n/).forEach((ln, i) => {
        for (const m of ln.matchAll(/<a\b[^>]*>/g)) {
          const href = m[0].match(/href="#([\w-]+)"/);
          const cls = m[0].match(/className="([^"]*)"/);
          if (href && cls && !m[0].includes('data-track')) items.push({ i, id: href[1], cls: cls[1].split(/\s+/) });
        }
      });
      const groups = [];
      let cur = [];
      for (const it of items) {
        if (cur.length && it.i - cur[cur.length - 1].i <= 1) cur.push(it);
        else { if (cur.length >= 3) groups.push(cur); cur = [it]; }
      }
      if (cur.length >= 3) groups.push(cur);
      const EMPH = /^(border-b(-\d)?|font-bold|font-extrabold|font-black|pb-1|pb-0\.5)$/;
      for (const g of groups) {
        const count = {};
        g.forEach(it => new Set(it.cls).forEach(t => { count[t] = (count[t] || 0) + 1; }));
        const fake = g.filter(it => it.cls.some(t => count[t] === 1 && EMPH.test(t)));
        if (fake.length === 1) {
          warn(tpl, `dòng ${fake[0].i + 1}: link header #${fake[0].id} hardcode style "đang active" (border-b/font-bold riêng 1 mục) — bỏ đi, hook useHeaderScrollSpy tự gắn aria-current theo section đang xem; muốn đổi màu active dùng aria-[current=location]:text-[#xxx] trên MỌI link của menu`);
        }
      }

      // (b) Mọi link header `#id` phải có đích `id="..."` thật (hoặc nằm trong _shared) — nếu không, bấm không cuộn tới đâu
      const ids = new Set(sharedIds);
      for (const m of tsx.matchAll(/\bid=(?:"([\w-]+)"|\{'([\w-]+)'\})/g)) ids.add(m[1] ?? m[2]);
      const dead = [...new Set(items.map(it => it.id))].filter(id => id !== 'top' && !ids.has(id));
      if (dead.length) warn(tpl, `link #${dead.join(', #')} không có phần tử id tương ứng trong template — bấm sẽ không cuộn tới đâu`);
    }
  }
}

// ── Tổng kết ──────────────────────────────────────────────────────────────────
console.log('');
if (unconverted.length) {
  console.log(`ℹ Chưa convert (chỉ có code.html thô, bỏ qua): ${unconverted.join(', ')}\n`);
}
console.log(`Kết quả: ${errors} lỗi · ${warnings} cảnh báo`);
process.exit(errors > 0 ? 1 : 0);
