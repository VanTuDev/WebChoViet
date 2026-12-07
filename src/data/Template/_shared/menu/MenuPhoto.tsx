/**
 * Ảnh món — có ảnh thì hiện ảnh; CHƯA có ảnh (món chủ quán tự thêm / nhập từ ảnh menu) thì
 * hiện ô minh hoạ theo bảng màu template + icon đoán theo tên món, thay vì ảnh vỡ hoặc mượn
 * ảnh của món mẫu khác (sai sự thật: khách thấy ảnh cà phê trứng cạnh tên "Bánh mì").
 */
import type { CSSProperties } from 'react';
import {
  Beef, Beer, CakeSlice, Citrus, Coffee, CookingPot, Cookie, Croissant, CupSoda, Donut, Drumstick,
  EggFried, Fish, Flame, GlassWater, Ham, IceCreamBowl, Leaf, Martini, Milk, Pizza, Salad, Sandwich,
  Shrimp, Soup, UtensilsCrossed, Wine,
  type LucideIcon,
} from 'lucide-react';

/** Ranh giới từ cho chữ Việt có dấu (`\b` của JS không hiểu ký tự ngoài ASCII) */
const W = (body: string) => new RegExp(`(^|[^\\p{L}\\p{N}])(?:${body})(?=$|[^\\p{L}\\p{N}])`, 'iu');

/** Thứ tự QUAN TRỌNG: luật cụ thể đứng trước (vd "sinh tố bơ" phải ra ly, không ra thịt bò) */
const ICON_RULES: [RegExp, LucideIcon][] = [
  [W('trà sữa|milk ?tea|trân châu|boba|bubble tea'), CupSoda],
  // Tên NHÓM món (tiêu đề danh mục) — đặt sớm để "Đồ uống"/"Tráng miệng" không rơi vào luật món
  [W('đồ uống|thức uống|giải khát|drinks?|beverages?|饮品|饮料|음료'), GlassWater],
  [W('tráng miệng|desserts?|sweets|甜品|디저트'), IceCreamBowl],
  [W('khai vị|appetizers?|starters?|前菜|전채'), Salad],
  [W('cà phê|cafe|café|coffee|espresso|latte|cappuccino|americano|mocha|macchiato|bạc xỉu|cold ?brew|phin|cacao|chocolate'), Coffee],
  [W('sinh tố|đá xay|smoothie|frappe|frappuccino|sữa chua|yogurt|yaourt'), CupSoda],
  [W('nước ép|nước cam|juice|chanh|lemonade|cam vắt|chanh dây|chanh leo|tắc'), Citrus],
  [W('soda|nước suối|nước khoáng|water|coca|pepsi|7up|sprite|nước ngọt'), GlassWater],
  [W('bia|beer|draft'), Beer],
  [W('cocktail|mocktail|martini|mojito'), Martini],
  [W('rượu|vang|wine|sake|soju|whisky|vodka'), Wine],
  [W('sữa tươi|milk'), Milk],
  [W('trà|tea|matcha|oolong|ô long|lài|atiso|hồng trà|lục trà|thảo mộc'), Leaf],
  [W('kem|ice ?cream|gelato|chè|flan|caramen|sương sáo|tào phớ'), IceCreamBowl],
  [W('croissant|sừng bò'), Croissant],
  [W('donut'), Donut],
  [W('cookie|bánh quy'), Cookie],
  [W('bánh mì|sandwich|burger|hamburger|bánh bao'), Sandwich],
  [W('pizza'), Pizza],
  [W('bánh|cake|tiramisu|mousse|cheesecake|tart|muffin|brownie|waffle|pancake'), CakeSlice],
  [W('lẩu|hot ?pot|nồi'), CookingPot],
  [W('phở|bún|miến|mì|mỳ|hủ tiếu|hủ tíu|cháo|canh|súp|soup|ramen|udon|soba|noodle'), Soup],
  [W('tôm|shrimp|prawn|cua|ghẹ|crab|mực|squid|bạch tuộc|ốc|sò|hàu|nghêu|ngao|oyster|clam|hải sản|seafood|lobster|tôm hùm'), Shrimp],
  [W('cá|fish|salmon|cá hồi|tuna|cá ngừ|sashimi|sushi|nigiri|maki|roll'), Fish],
  [W('gà|chicken|vịt|duck|ngan|chim|bồ câu'), Drumstick],
  [W('bò|beef|steak|wagyu|bít tết'), Beef],
  [W('heo|lợn|pork|sườn|ba chỉ|ba rọi|thịt|xá xíu|giò|chả|nem|xúc xích|ham|bacon'), Ham],
  [W('trứng|egg|ốp la'), EggFried],
  [W('gỏi|nộm|salad|rau|nấm|đậu|chay|vegan|vegetarian'), Salad],
  [W('nướng|grill|bbq|xiên|quay'), Flame],
];

export function pickDishIcon(name: string | undefined, fallback: LucideIcon = UtensilsCrossed): LucideIcon {
  const text = (name ?? '').normalize('NFC');
  for (const [re, Icon] of ICON_RULES) if (re.test(text)) return Icon;
  return fallback;
}

interface MenuPhotoProps {
  /** URL ảnh — rỗng/undefined thì hiện ô minh hoạ */
  src?: string;
  alt: string;
  /** Tên món — để đoán icon minh hoạ */
  name?: string;
  /** Class của ẢNH (kích thước, bo góc, object-cover, hover scale...) — ô minh hoạ dùng lại để giữ đúng khung */
  className?: string;
  style?: CSSProperties;
  /** Màu nhấn template, vd "#8B5A2B" */
  accent?: string;
  /** Nền tối → ô minh hoạ dùng nền trắng mờ */
  tone?: 'light' | 'dark';
  /** Icon khi không đoán được từ tên — quán cà phê truyền `Coffee` */
  fallbackIcon?: LucideIcon;
  loading?: 'lazy' | 'eager';
}

export default function MenuPhoto({
  src, alt, name, className = '', style, accent = '#8B5A2B', tone = 'light', fallbackIcon, loading = 'lazy',
}: MenuPhotoProps) {
  if (src) return <img src={src} alt={alt} loading={loading} className={className} style={style} />;

  const Icon = pickDishIcon(name ?? alt, fallbackIcon);
  const bg = tone === 'dark'
    ? 'radial-gradient(120% 100% at 25% 15%, rgba(255,255,255,0.14), rgba(255,255,255,0.04))'
    : `radial-gradient(120% 100% at 25% 15%, color-mix(in srgb, ${accent} 20%, transparent), color-mix(in srgb, ${accent} 7%, transparent))`;
  const iconColor = tone === 'dark' ? 'rgba(255,255,255,0.55)' : `color-mix(in srgb, ${accent} 70%, transparent)`;

  return (
    <span
      role="img"
      aria-label={alt}
      className={className}
      // display/căn giữa đặt inline để không đụng class hiển thị sẵn có trong className của ảnh
      style={{ background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...style }}
    >
      <Icon aria-hidden strokeWidth={1.25} style={{ color: iconColor, width: '34%', height: '34%', maxWidth: 64, maxHeight: 64, minWidth: 18, minHeight: 18 }} />
    </span>
  );
}
