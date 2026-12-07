/**
 * Ảnh phòng — có ảnh thì hiện ảnh; phòng CHƯA có ảnh (chủ site thêm phòng mới / AI tạo thêm phòng)
 * thì hiện ô minh hoạ theo màu template + icon đoán theo tên phòng (lều, villa nguyên căn, phòng gia
 * đình...), thay vì mượn ảnh của phòng mẫu khác (sai sự thật với khách đặt phòng).
 */
import { BedDouble, BedSingle, House, Tent, TreePine, Users, Waves, type LucideIcon } from 'lucide-react';
import MenuPhoto from '../menu/MenuPhoto';

const W = (body: string) => new RegExp(`(^|[^\p{L}\p{N}])(?:${body})(?=$|[^\p{L}\p{N}])`, 'iu');

const ROOM_ICON_RULES: [RegExp, LucideIcon][] = [
  [W('lều|tent|glamping|cắm trại|camp(?:ing)?|帐篷|露营|텐트|캠핑|글램핑'), Tent],
  [W('dorm|tập thể|giường tầng|bunk|多人间|上下铺|도미토리'), BedSingle],
  [W('gia đình|family|đoàn|group|家庭|家族|가족|단체'), Users],
  [W('bungalow|cabin|nhà gỗ|chòi|nhà sàn|tree ?house|木屋|小屋|방갈로|오두막'), TreePine],
  [W('villa|biệt thự|nguyên căn|whole house|entire|別墅|别墅|빌라|독채'), House],
  [W('hồ bơi|bể bơi|pool|biển|sea|ocean|beach|river|sông|泳池|海景|풀빌라|오션'), Waves],
];

export function pickRoomIcon(name: string | undefined): LucideIcon {
  const text = (name ?? '').normalize('NFC');
  for (const [re, Icon] of ROOM_ICON_RULES) if (re.test(text)) return Icon;
  return BedDouble;
}

interface Props {
  src?: string;
  alt: string;
  /** Tên phòng — để đoán icon minh hoạ */
  name?: string;
  className?: string;
  accent?: string;
  tone?: 'light' | 'dark';
  loading?: 'lazy' | 'eager';
}

export default function RoomPhoto({ src, alt, name, className, accent, tone, loading }: Props) {
  // name="" để MenuPhoto KHÔNG đoán icon món ăn từ tên phòng (vd "Sơn Trà Suite" ra icon lá trà)
  return (
    <MenuPhoto src={src} alt={alt} name="" fallbackIcon={pickRoomIcon(name ?? alt)} className={className} accent={accent} tone={tone} loading={loading} />
  );
}
