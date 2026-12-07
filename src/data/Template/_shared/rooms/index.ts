/**
 * Danh sách phòng co giãn cho template lưu trú — dùng chung bộ phân trang của menu
 * (`MenuPager` với `unit="room"`: trượt ngang / "Xem thêm N phòng" / hiện tất cả theo cài đặt site)
 * + ảnh theo vị trí (`createMenuImageResolver`, quy ước `_sample` — xem _shared/menu/menuData.ts).
 */
export { default as RoomPhoto, pickRoomIcon } from './RoomPhoto';
export { ROOM_LISTS, getRoomList } from './roomLists';
export type { RoomListSpec } from './roomLists';
