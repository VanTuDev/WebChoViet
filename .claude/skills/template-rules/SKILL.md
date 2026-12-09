---
name: FrontEnd-WebChoViet:template-rules
description: Use whenever creating a NEW template under src/data/Template/<category>/<Name>/, or editing/reviewing an EXISTING converted template (has index.tsx). Enforces the checklist that keeps templates sellable and functional — Google Maps embed, full i18n (vi/en/zh/ko), required sections per category, correct lang-prop wiring, inline-edit/analytics attributes. Also triggers on "thêm template", "convert template", "kiểm tra template", "template rules", "validate template".
---

# Quy tắc bắt buộc cho Template WebChoViet

Nguồn gốc: session 2026-07-04, sau khi kiểm tra tay phát hiện phần lớn template
KHÔNG cho user nhúng Google Maps của họ — một tính năng bắt buộc theo yêu cầu
sản phẩm. Đây là bộ quy tắc đầy đủ để việc đó (và các lỗi tương tự) không lặp lại.

**Trước khi coi 1 template là xong, LUÔN chạy:**
```bash
cd WebChoViet   # thư mục frontend (cạnh WebChoViet-Server)
node scripts/validate-templates.mjs
```
Exit code 0 = đạt. Script quét MỌI template đã convert (có `index.tsx`), không cần chỉ định tên.

## 1. Nhúng Google Maps — BẮT BUỘC, không ngoại lệ

Mọi template, bất kể category, phải có:
- 1 field `mapUrl` trong `i18n/vi.json` (thường trong section `contact`/`location`/`info` — tên section tuỳ template, miễn key con tên là `mapUrl`).
- 1 `<iframe>` trong `index.tsx` render `mapUrl` đó qua `toGoogleMapsEmbedUrl()` (import từ `utils/googleMaps`), với fallback đẹp (ảnh tĩnh hoặc icon `MapPin` từ lucide-react + địa chỉ) khi `mapUrl` rỗng — KHÔNG để trống trắng.
- `loading="lazy"`, `referrerPolicy="no-referrer-when-downgrade"`, `title="Google Maps"`, `allowFullScreen` trên iframe.

**Vì sao dùng `toGoogleMapsEmbedUrl` + `mapUrl` thay vì tự parse URL:** `utils/googleMaps.ts` có `isGoogleMapsEmbedUrl()` validate đúng 2 dạng URL trình duyệt cho phép nhúng (`/maps/embed` hoặc `output=embed`) — link "Chia sẻ" thường của Google Maps bị `X-Frame-Options` chặn, không nhúng được. EditorPanel (FE, ngoài phạm vi thư mục Template) tự động render ô nhập `MapEmbedField` cho MỌI key tên đúng `mapUrl` — không cần code gì thêm ở phía editor, chỉ cần đặt đúng tên key.

Copy hướng dẫn cho user (đặt cạnh field mapUrl trong UI editor, không phải trong code template):
```
1. Mở Google Maps → tìm địa điểm
2. Nhấn Chia sẻ → tab Nhúng bản đồ
3. Nhấn Sao chép HTML rồi dán thẳng vào đây
```

## 2. i18n đủ 4 ngôn ngữ — vi / en / zh / ko

- `i18n/vi.json` là **schema gốc** — mọi ngôn ngữ khác phải khớp CHÍNH XÁC cấu trúc key (không thiếu, không thừa, mảng cùng độ dài). Validator check việc này tự động (`diffKeyStructure`).
- Không được chỉ có vi+en rồi bỏ zh/ko — nền tảng quảng cáo "đa ngôn ngữ" như một tính năng cốt lõi (xem LanguageSwitcher trên PublicSitePage), thiếu 1 ngôn ngữ là tính năng bị hỏng một nửa cho site đó.
- Dịch thật, không dịch máy chung chung — giữ nguyên tên riêng (tên quán, tên món có thương hiệu), địa chỉ Việt Nam giữ nguyên hoặc theo văn phong ngôn ngữ đích (vd tiếng Anh bỏ dấu, tiếng Trung/Hàn dịch nghĩa địa danh phổ thông).

## 3. Section bắt buộc theo category

| Category     | Bắt buộc phải có (1 trong các key) |
|---|---|
| coffee, milk-tea, restaurant | `menu` / `menuSection` / `drinks` |
| gym | `programs` VÀ `membership` |
| spa | `services` |
| wedding | (`events` hoặc `timeline`) VÀ `rsvp` |

Lý do: đây là các section mà khách mua template loại đó luôn kỳ vọng có sẵn —
thiếu menu ở 1 template quán ăn/quán trà sữa nghĩa là template không dùng được
ngay khi mua, phải tự code thêm.

## 4. Lang phải lấy từ prop — không giữ state nội bộ độc lập

**Bug điển hình đã sửa hàng loạt:** `const [lang, setLang] = useState<Lang>(initialLang)` —
khi component mount, `useState` chỉ đọc `initialLang` MỘT LẦN. Sau đó nếu
`PublicSitePage`/`TemplateEditorPage` đổi prop `lang` (vd khách bấm
LanguageSwitcher ở khung ngoài, hoặc editor đổi tab ngôn ngữ), component
KHÔNG re-render theo — vẫn hiển thị ngôn ngữ cũ.

Đúng 2 cách chấp nhận được:

**A. Template đơn giản, không có switcher nội bộ riêng** — nhận thẳng từ prop, không `useState`:
```tsx
interface Props { lang?: string }
export default function MyTemplate({ lang = 'vi' }: Props) {
  const activeLang: Lang = (['vi','en','zh','ko'] as const).includes(lang as Lang) ? (lang as Lang) : 'vi';
  const t = deepMerge(translations[activeLang], customData) as typeof viJson;
  ...
}
```

**B. Template có `<LanguageSwitcher>` riêng (khách đổi ngôn ngữ ngay trên trang)** — dùng hook dùng chung `useTemplateLang` (từ `src/data/Template/_shared/LanguageSwitcher.tsx`), KHÔNG tự viết `useState` + `useEffect` đồng bộ lại:
```tsx
import LanguageSwitcher, { useTemplateLang } from '../../_shared/LanguageSwitcher';
const { activeLang: lang, setActiveLang: setLang } = useTemplateLang(propLang, ['vi','en','zh','ko'] as const);
```
Hook này tự đồng bộ khi prop đổi (editor luôn thắng) NHƯNG vẫn cho khách bấm đổi tại chỗ.

## 5. Inline-edit & analytics attributes (khuyến nghị, validator chỉ WARN)

- `data-field="path.to.key"` trên mọi text/heading hiển thị trực tiếp nội dung từ `t.*` — cho phép chủ site click-để-sửa ngay trên preview thay vì phải mở panel bên cạnh. Mục tiêu ≥5 field/template.
- `data-section="sectionName"` trên mỗi `<section>`/`<nav>`/`<footer>` lớn — dùng cho việc nhảy nhanh tới section khi sửa. Mục tiêu ≥3 section.
- `data-track="tênHànhĐộng"` trên các CTA có giá trị đo lường chuyển đổi thật (gọi điện, đặt bàn, click Zalo, submit form đặt hàng) — nếu thiếu, chủ site không đo được hiệu quả trang.

## 6. Icon — BẮT BUỘC dùng lucide-react, KHÔNG dùng emoji

Nguồn gốc: session 2026-07-05, người dùng phát hiện các icon kiểu `📍`/`📞`/`🕐`
rải rác trong nhiều template (địa chỉ/điện thoại/giờ mở cửa, badge hero, feature
card, timeline...) và yêu cầu xoá sạch — emoji render không đồng nhất giữa
OS/font (méo, lệch baseline, đổi màu tuỳ hệ điều hành, không style/tô màu theo
theme được), trong khi cả dự án (EditorPanel, SiteHeader, mọi trang admin/dashboard)
đã dùng `lucide-react` làm chuẩn icon duy nhất.

- **Icon trang trí/UI** (địa chỉ, điện thoại, giờ, ngày, món ăn, quả tim, dấu tick,
  ngôi sao đánh giá, bản đồ...): LUÔN import từ `lucide-react`, không dùng emoji
  character (`📍`, `📞`, `🕐`, `✓`, `⭐`, `❤️`...) dù đặt trong `<span>` hay JSON i18n.
- Nếu icon gán theo thứ tự item của 1 mảng nội dung (vd feature cards, timeline
  mốc sự kiện, danh mục menu) — định nghĩa 1 mảng component lucide theo index
  NGOÀI i18n (icon là trang trí, không phải nội dung dịch), KHÔNG lưu icon dưới
  dạng emoji string trong `i18n/vi.json`. Ví dụ:
  ```tsx
  import { Coffee, Bean, Leaf, CakeSlice } from 'lucide-react';
  const CATEGORY_ICONS = [Coffee, Bean, Leaf, CakeSlice];
  // render: const Icon = CATEGORY_ICONS[i] ?? Coffee; <Icon className="w-6 h-6" />
  ```
- Text field dạng badge (vd `hero.badge: "🏋️ Phòng Gym Hiện Đại..."`) KHÔNG được
  gắn tiền tố emoji vào chuỗi dịch — chỉ giữ nội dung chữ thuần, icon minh hoạ
  (nếu cần) render riêng bằng lucide component cạnh field đó trong JSX.
- Material Symbols (`material-symbols-outlined`, đã load qua Google Fonts trong
  `index.html`) vẫn được chấp nhận ở các template đã dùng sẵn (vd Coffe-2, Coffe-4)
  — không bắt buộc migrate ngược, nhưng **template mới không nên dùng** để tránh
  2 hệ icon khác nhau trong cùng codebase; ưu tiên lucide-react.
- Chỉ tránh thêm: `<img>` icon rời rạc không đồng bộ style với phần còn lại của template.

## 7. Đăng ký vào registry

Template mới PHẢI có entry trong `src/data/templates/categories/<category>.ts`
(import schema `vi.json` + object `TemplateDefinition` với `component: lazy(() => import(...))`)
— xem `src/data/templates/README.md` để biết chi tiết từng bước. Thiếu bước này,
template tồn tại trong code nhưng không hiện ở Marketplace, không mua được.

**`id` của template MỚI nên viết thường (kebab-case, không chữ hoa)** dù tên thư mục
`src/data/Template/<category>/<Name-N>/` viết hoa chữ đầu (vd thư mục `DentalClinic-1`
→ `id: 'dentalclinic-1'`, giống cách coffee đã làm: thư mục `Coffe-1` → `id: 'coffe-1'`).
Lý do: `utils/templateScreens.ts` map `screen.png` của mọi template theo tên thư mục
lowercase để phục vụ hiệu ứng hover-cuộn `.tmpl-screen` (Marketplace card + card
"Website của tôi" ở Dashboard) — `TEMPLATE_SCREEN_BY_ID[t.id]` giờ đã tra không phân
biệt hoa/thường (Proxy, sửa session 2026-07-21 sau khi phát hiện cả 6 template
dentalClinic bị mất hiệu ứng do `id: 'dentalClinic-1'` lệch case với thư mục) nên
KHÔNG còn là lỗi chức năng, nhưng validator vẫn WARN để nhắc đặt đúng chuẩn ngay
từ đầu. **TUYỆT ĐỐI không tự đổi `id` của template đã publish** dù đang lệch case —
site khách hàng đã tạo có thể đang lưu đúng `id` đó (vd `site.templateId` trong DB);
đổi id sau khi publish làm site cũ tham chiếu tới template không tồn tại nữa.

## 8. Hiệu ứng cuộn (Reveal) — BẮT BUỘC cho mọi section

Nguồn gốc: session 2026-07-21, user phát hiện 6 template DentalClinic-1..6 không có
hiệu ứng xuất hiện khi cuộn trang trong khi các template coffee đã có — trải nghiệm
xem trước bị "cứng", không đúng chuẩn chất lượng chung của các template khác.

Mọi template PHẢI dùng component dùng chung `Reveal` (`src/data/Template/_shared/Reveal.tsx`,
import theo đường dẫn tương đối `'../../_shared/Reveal'`) để bọc:
- Heading + subtitle + CTA của mọi section (không riêng hero) — `variant="fade-up"`,
  `delay` tăng dần (0, 100, 200, 300...) để tạo hiệu ứng stagger.
- Mỗi item trong `.map()` (card dịch vụ, dòng bảng giá, testimonial, ảnh gallery...) —
  `variant="fade-up"` hoặc `"zoom-in"`, `delay={i * 100}` (hoặc tương tự) theo index.
- Ảnh lớn (hero, portrait, ảnh kết quả) — `variant="blur-up"` hoặc `"zoom-in"`.

Quy tắc an toàn khi bọc (xem thêm comment đầu file `Reveal.tsx`):
- TUYỆT ĐỐI không bọc Reveal quanh phần tử `sticky`/`fixed` (nav dính, nút CTA nổi) —
  `transform` trên tổ tiên làm fixed/sticky lệch gốc toạ độ.
- Nếu 1 phần tử đã có hover transform riêng (`hover:-translate-y`, `hover:scale`...),
  bọc Reveal ở NGOÀI phần tử đó, không làm mất transform hover.
- Giữ nguyên chính xác `data-field`, `data-section`, `data-track`, `id`, className/style
  hiện có — Reveal chỉ THÊM hiệu ứng bao ngoài, không đổi nội dung/style khác.
- Dùng prop `as` để giữ đúng thẻ HTML ngữ nghĩa khi bọc trực tiếp 1 phần tử leaf
  (vd `<Reveal as="h2" variant="fade-up">`); dùng `<Reveal className="...">` như div
  bọc ngoài khi bọc nhiều phần tử con cùng lúc (cả 1 card).
- Reveal kế thừa `HTMLAttributes<HTMLElement>` — KHÔNG có prop `href`. Nếu cần bọc
  1 thẻ `<a>`, bọc `<Reveal><a href="...">...</a></Reveal>` thay vì `<Reveal as="a" href="...">`
  (lỗi TS2322 điển hình nếu làm sai — đã gặp ở DentalClinic-5).
- Tham khảo template Coffe-1 (`src/data/Template/coffee/Coffe-1/index.tsx`) làm ví dụ
  chuẩn đã áp dụng đúng pattern trên toàn bộ section.

## 9. Font — CHỈ dùng Be Vietnam Pro (không khai báo font riêng)

Nguồn gốc: session 2026-11-29 — index.html bỏ tải Lexend toàn cục khiến 8 template
đang dùng `font-['Lexend']` rơi về font Times; sau đó chủ dự án quyết định thống nhất
font MỌI template là Be Vietnam Pro.

- Template KHÔNG dùng `font-['Tên Font']`, `style={{ fontFamily: ... }}`, `font-family:` trong
  CSS riêng, hay `<link>` Google Fonts cho font chữ. Lớp bọc `.tpl-font` (src/index.css) đặt
  Be Vietnam Pro cho toàn bộ template và ghi đè `--font-sans/serif/mono/display/lexend...`,
  nên các class Tailwind `font-sans`, `font-serif`, `font-display`... vẫn dùng được.
- Tạo tương phản tiêu đề bằng độ đậm (`font-semibold`/`font-bold`/`font-extrabold`) và cỡ chữ.
- Được phép nạp Noto Sans KR/SC làm fallback chữ Hàn/Trung (chỉ tải khi trang có ký tự đó).

## 10. Header điều hướng `#section` — mục active PHẢI khớp section đang xem

Nguồn gốc: session 2026-12-09, user phát hiện ở Coffe-7: đang xem nội dung "Câu chuyện" nhưng header vẫn
tô đậm "Menu" — vì mục đầu tiên của header bị **hardcode style active** (`font-bold border-b-2 ...`), không
liên quan vị trí cuộn. Lỗi này có ở ~26/58 template (hầu hết hardcode mục đầu, các template còn lại thì
không có trạng thái active nào).

**Cơ chế đã có sẵn — template KHÔNG phải tự viết scrollspy.** Hook `useHeaderScrollSpy`
(`src/data/Template/_shared/useHeaderScrollSpy.ts`) được gắn 1 lần trong `<TemplateFrame>`
(`_shared/TemplateFrame.tsx`) — lớp bọc mà các trang host (PublicSitePage, TemplatePreviewPage,
TemplateEditorPage) dùng thay cho `<div className="tpl-font">`. Hook tự:
- nhận mục menu = `<a href="#id">` trong `<header>`/`<nav>` (không phải footer), có `#id` tồn tại trong template
  (riêng `#top` = đầu trang), **không có `data-track`** (nút CTA), không phải logo/tên quán (link về đầu
  trang có chữ to hơn hẳn các mục khác, hoặc `data-field` chứa `brand`/`logo`);
- gắn `aria-current="location"` lên mục của section đang ở vùng đọc khi cuộn tay; bấm mục (hoặc nút CTA
  trong trang trỏ `#id`) → mục đó sáng NGAY, không nhấp nháy qua các section ở giữa;
- đặt `scroll-margin-top` = chiều cao header cố định/dính cho section đích chưa có `scroll-mt-*`, để tiêu đề
  section không bị header che sau khi bấm;
- chạy đúng cả trong khung cuộn riêng (editor desktop) và iframe điện thoại (editor mobile).
Kiểu mặc định của mục active (gạch chân theo màu chữ) nằm ở `.tpl-font a[aria-current="location"]` trong `index.css`.

**Việc template phải làm (và không được làm):**
- ❌ KHÔNG hardcode "active" cho 1 mục cố định (`font-bold`/`border-b-2`/màu nổi chỉ trên link đầu). Mọi link của
  menu dùng CHUNG 1 bộ class "không active".
- ✅ Muốn mục active đổi màu theo bảng màu template: thêm `aria-[current=location]:text-[#màu]` vào class của
  MỌI link menu (cùng 1 chuỗi). Đừng thêm `font-bold`/đổi `padding` khi active — làm các mục khác nhảy chỗ.
- ✅ Mỗi mục menu trỏ tới **1 section riêng** có `id` thật. Không để 2 mục menu cùng trỏ 1 `#id` nếu tránh
  được (nhãn "Địa điểm" mà cuộn tới "Đặt bàn" là sai nhãn); nếu bắt buộc, hook chỉ tô mục vừa bấm/mục đầu.
  Nhãn mục phải đúng nội dung section đích (đã gặp: DentalClinic-6 gắn nhãn "Dịch vụ" cho `#technology`).
- ✅ Nút CTA trên header (Đặt bàn/Đặt phòng/Tư vấn…) gắn `data-track` — hook dựa vào đó để KHÔNG tô nó như mục menu.
  Link không muốn tính (mục con của dropdown...): `data-nav-spy="off"`; ép tính 1 link: `data-nav-spy="on"`.
- ✅ Thứ tự mục menu = thứ tự section trên trang.
- Đừng tự viết `<div className="tpl-font">` ở host mới — dùng `<TemplateFrame>`; nếu không, template mất cả font lẫn scrollspy.
- `validate-templates.mjs` WARN khi: (a) có "active giả" hardcode trong dãy link `#id`; (b) link `#id` không có phần tử `id` đích.

## Quy trình review nhanh 1 template

1. Đọc `i18n/vi.json` — có `mapUrl` chưa, có section bắt buộc của category chưa.
2. Đọc `index.tsx` — có `<iframe>` dùng `toGoogleMapsEmbedUrl` chưa, `lang` có lấy đúng từ prop không (không còn `initialLang`/`useState<Lang>(initialLang)`), có bọc `Reveal` cho toàn bộ section chưa (mục 8), `id` trong registry có viết thường không (mục 7), header có hardcode "active" cho 1 mục không / mỗi mục menu trỏ 1 section riêng có `id` thật (mục 10).
3. Chạy `node scripts/validate-templates.mjs` — sửa tới khi 0 ERROR (WARN có thể chấp nhận nếu có lý do, nhưng nên sửa nếu rẻ).
4. `pnpm run lint` (tsc --noEmit) + `pnpm run build` để chắc chắn không vỡ build.
