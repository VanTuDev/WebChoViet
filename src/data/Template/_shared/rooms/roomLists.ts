/**
 * Danh sách phòng của từng template lưu trú (đường dẫn mảng trong i18n) — dùng cho:
 * - "Tạo từ Google Maps": chủ site chọn số phòng muốn có → AI tạo đúng số phòng đó (listCounts);
 * - Mini ERP / form đặt phòng: biết danh sách tên phòng nằm ở đâu.
 * Thêm template lưu trú mới → khai báo thêm 1 dòng ở đây.
 */
export interface RoomListSpec {
  /** Đường dẫn mảng phòng trong nội dung, vd "rooms.items" */
  path: string;
  /** Số phòng mẫu trong template */
  sampleCount: number;
  /** Gọi tên đơn vị cho chủ site: phòng / căn villa / lều... */
  unitLabel: string;
}

export const ROOM_LISTS: Record<string, RoomListSpec> = {
  'villa-1': { path: 'rooms.items', sampleCount: 4, unitLabel: 'phòng' },
  'villa-2': { path: 'rooms.items', sampleCount: 3, unitLabel: 'phòng' },
  'villa-3': { path: 'rooms.items', sampleCount: 4, unitLabel: 'phòng' },
  'villa-4': { path: 'rooms.items', sampleCount: 4, unitLabel: 'phòng' },
  'villa-5': { path: 'rooms.items', sampleCount: 3, unitLabel: 'phòng' },
  'villa-6': { path: 'rooms.items', sampleCount: 4, unitLabel: 'phòng' },
  'villa-7': { path: 'rooms.items', sampleCount: 3, unitLabel: 'phòng' },
  'villa-8': { path: 'villas.items', sampleCount: 4, unitLabel: 'căn villa' },
  'villa-9': { path: 'spaces.items', sampleCount: 3, unitLabel: 'căn' },
  'villa-10': { path: 'zones.items', sampleCount: 3, unitLabel: 'khu lều' },
  'villa-11': { path: 'rooms.items', sampleCount: 3, unitLabel: 'phòng' },
  'villa-13': { path: 'villas.items', sampleCount: 4, unitLabel: 'căn villa' },
  'villa-14': { path: 'stays.items', sampleCount: 2, unitLabel: 'kiểu lưu trú' },
};

export function getRoomList(templateId: string | undefined): RoomListSpec | undefined {
  return templateId ? ROOM_LISTS[templateId.toLowerCase()] : undefined;
}
