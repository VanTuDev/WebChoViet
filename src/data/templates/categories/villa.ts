import { lazy } from 'react';
import type { TemplateDefinition } from '../types';
import img_Villa1_card from '../../Template/villa/Villa-1/images/card.jpg';
import img_Villa1_heroBg from '../../Template/villa/Villa-1/images/heroBg.jpg';
import img_Villa1_roomZenGarden from '../../Template/villa/Villa-1/images/roomZenGarden.jpg';
import img_Villa1_roomPoolSuite from '../../Template/villa/Villa-1/images/roomPoolSuite.jpg';
import img_Villa1_roomFamilyVilla from '../../Template/villa/Villa-1/images/roomFamilyVilla.jpg';
import img_Villa1_roomSkyLoft from '../../Template/villa/Villa-1/images/roomSkyLoft.jpg';
import img_Villa1_galleryExterior from '../../Template/villa/Villa-1/images/galleryExterior.jpg';
import img_Villa1_galleryInterior from '../../Template/villa/Villa-1/images/galleryInterior.jpg';
import img_Villa1_galleryArchitecture from '../../Template/villa/Villa-1/images/galleryArchitecture.jpg';
import img_Villa1_galleryPoolNight from '../../Template/villa/Villa-1/images/galleryPoolNight.jpg';
import img_Villa1_welcomeTray from '../../Template/villa/Villa-1/images/welcomeTray.jpg';
import img_Villa1_avatar1 from '../../Template/villa/Villa-1/images/avatar1.jpg';
import img_Villa1_avatar2 from '../../Template/villa/Villa-1/images/avatar2.jpg';
import img_Villa1_avatar3 from '../../Template/villa/Villa-1/images/avatar3.jpg';
import img_Villa2_card from '../../Template/villa/Villa-2/images/card.jpg';
import img_Villa2_heroBg from '../../Template/villa/Villa-2/images/heroBg.jpg';
import img_Villa2_introMain from '../../Template/villa/Villa-2/images/introMain.jpg';
import img_Villa2_introSecondary from '../../Template/villa/Villa-2/images/introSecondary.jpg';
import img_Villa2_highlight1 from '../../Template/villa/Villa-2/images/highlight1.jpg';
import img_Villa2_highlight2 from '../../Template/villa/Villa-2/images/highlight2.jpg';
import img_Villa2_room1 from '../../Template/villa/Villa-2/images/room1.jpg';
import img_Villa2_room2 from '../../Template/villa/Villa-2/images/room2.jpg';
import img_Villa2_room3 from '../../Template/villa/Villa-2/images/room3.jpg';
import img_Villa2_gallery1 from '../../Template/villa/Villa-2/images/gallery1.jpg';
import img_Villa2_gallery2 from '../../Template/villa/Villa-2/images/gallery2.jpg';
import img_Villa2_gallery3 from '../../Template/villa/Villa-2/images/gallery3.jpg';
import img_Villa2_gallery4 from '../../Template/villa/Villa-2/images/gallery4.jpg';
import img_Villa2_avatar1 from '../../Template/villa/Villa-2/images/avatar1.jpg';
import img_Villa2_avatar2 from '../../Template/villa/Villa-2/images/avatar2.jpg';
import img_Villa2_avatar3 from '../../Template/villa/Villa-2/images/avatar3.jpg';
import img_Villa3_card from '../../Template/villa/Villa-3/images/card.jpg';
import img_Villa3_heroBg from '../../Template/villa/Villa-3/images/heroBg.jpg';
import img_Villa3_storyImg from '../../Template/villa/Villa-3/images/storyImg.jpg';
import img_Villa3_room1 from '../../Template/villa/Villa-3/images/room1.jpg';
import img_Villa3_room2 from '../../Template/villa/Villa-3/images/room2.jpg';
import img_Villa3_room3 from '../../Template/villa/Villa-3/images/room3.jpg';
import img_Villa3_room4 from '../../Template/villa/Villa-3/images/room4.jpg';
import img_Villa3_gallery1 from '../../Template/villa/Villa-3/images/gallery1.jpg';
import img_Villa3_gallery2 from '../../Template/villa/Villa-3/images/gallery2.jpg';
import img_Villa3_gallery3 from '../../Template/villa/Villa-3/images/gallery3.jpg';
import img_Villa3_gallery4 from '../../Template/villa/Villa-3/images/gallery4.jpg';
import img_Villa3_avatar1 from '../../Template/villa/Villa-3/images/avatar1.jpg';
import img_Villa3_avatar2 from '../../Template/villa/Villa-3/images/avatar2.jpg';
import img_Villa3_avatar3 from '../../Template/villa/Villa-3/images/avatar3.jpg';
import img_Villa4_card from '../../Template/villa/Villa-4/images/card.jpg';
import img_Villa4_heroBg from '../../Template/villa/Villa-4/images/heroBg.jpg';
import img_Villa4_heritageImg from '../../Template/villa/Villa-4/images/heritageImg.jpg';
import img_Villa4_fireplaceImg from '../../Template/villa/Villa-4/images/fireplaceImg.jpg';
import img_Villa4_room1 from '../../Template/villa/Villa-4/images/room1.jpg';
import img_Villa4_room2 from '../../Template/villa/Villa-4/images/room2.jpg';
import img_Villa4_room3 from '../../Template/villa/Villa-4/images/room3.jpg';
import img_Villa4_room4 from '../../Template/villa/Villa-4/images/room4.jpg';
import img_Villa4_gallery1 from '../../Template/villa/Villa-4/images/gallery1.jpg';
import img_Villa4_gallery2 from '../../Template/villa/Villa-4/images/gallery2.jpg';
import img_Villa4_gallery3 from '../../Template/villa/Villa-4/images/gallery3.jpg';
import img_Villa4_gallery4 from '../../Template/villa/Villa-4/images/gallery4.jpg';
import img_Villa4_avatar1 from '../../Template/villa/Villa-4/images/avatar1.jpg';
import img_Villa4_avatar2 from '../../Template/villa/Villa-4/images/avatar2.jpg';
import img_Villa4_avatar3 from '../../Template/villa/Villa-4/images/avatar3.jpg';
import img_Villa5_card from '../../Template/villa/Villa-5/images/card.jpg';
import img_Villa5_heroBg from '../../Template/villa/Villa-5/images/heroBg.jpg';
import img_Villa5_room1 from '../../Template/villa/Villa-5/images/room1.jpg';
import img_Villa5_room2 from '../../Template/villa/Villa-5/images/room2.jpg';
import img_Villa5_room3 from '../../Template/villa/Villa-5/images/room3.jpg';
import img_Villa5_gallery1 from '../../Template/villa/Villa-5/images/gallery1.jpg';
import img_Villa5_gallery2 from '../../Template/villa/Villa-5/images/gallery2.jpg';
import img_Villa5_gallery3 from '../../Template/villa/Villa-5/images/gallery3.jpg';
import img_Villa5_gallery4 from '../../Template/villa/Villa-5/images/gallery4.jpg';
import img_Villa5_avatar1 from '../../Template/villa/Villa-5/images/avatar1.jpg';
import img_Villa5_avatar2 from '../../Template/villa/Villa-5/images/avatar2.jpg';
import img_Villa5_avatar3 from '../../Template/villa/Villa-5/images/avatar3.jpg';
import img_Villa6_card from '../../Template/villa/Villa-6/images/card.jpg';
import img_Villa6_heroBg from '../../Template/villa/Villa-6/images/heroBg.jpg';
import img_Villa6_aboutImg from '../../Template/villa/Villa-6/images/aboutImg.jpg';
import img_Villa6_room1 from '../../Template/villa/Villa-6/images/room1.jpg';
import img_Villa6_room2 from '../../Template/villa/Villa-6/images/room2.jpg';
import img_Villa6_room3 from '../../Template/villa/Villa-6/images/room3.jpg';
import img_Villa6_room4 from '../../Template/villa/Villa-6/images/room4.jpg';
import img_Villa6_gallery1 from '../../Template/villa/Villa-6/images/gallery1.jpg';
import img_Villa6_gallery2 from '../../Template/villa/Villa-6/images/gallery2.jpg';
import img_Villa6_gallery3 from '../../Template/villa/Villa-6/images/gallery3.jpg';
import img_Villa6_gallery4 from '../../Template/villa/Villa-6/images/gallery4.jpg';
import img_Villa6_avatar1 from '../../Template/villa/Villa-6/images/avatar1.jpg';
import img_Villa6_avatar2 from '../../Template/villa/Villa-6/images/avatar2.jpg';
import img_Villa6_avatar3 from '../../Template/villa/Villa-6/images/avatar3.jpg';
import img_Villa7_card from '../../Template/villa/Villa-7/images/card.jpg';
import img_Villa7_heroBg from '../../Template/villa/Villa-7/images/heroBg.jpg';
import img_Villa7_introImg from '../../Template/villa/Villa-7/images/introImg.jpg';
import img_Villa7_roomFeatured from '../../Template/villa/Villa-7/images/roomFeatured.jpg';
import img_Villa7_room1 from '../../Template/villa/Villa-7/images/room1.jpg';
import img_Villa7_room2 from '../../Template/villa/Villa-7/images/room2.jpg';
import img_Villa7_room3 from '../../Template/villa/Villa-7/images/room3.jpg';
import img_Villa7_amenitiesImg from '../../Template/villa/Villa-7/images/amenitiesImg.jpg';
import img_Villa7_gallery1 from '../../Template/villa/Villa-7/images/gallery1.jpg';
import img_Villa7_gallery2 from '../../Template/villa/Villa-7/images/gallery2.jpg';
import img_Villa7_gallery3 from '../../Template/villa/Villa-7/images/gallery3.jpg';
import img_Villa7_gallery4 from '../../Template/villa/Villa-7/images/gallery4.jpg';
import img_Villa7_avatar1 from '../../Template/villa/Villa-7/images/avatar1.jpg';
import img_Villa7_avatar2 from '../../Template/villa/Villa-7/images/avatar2.jpg';
import img_Villa7_avatar3 from '../../Template/villa/Villa-7/images/avatar3.jpg';
import img_Villa8_card from '../../Template/villa/Villa-8/images/card.jpg';
import img_Villa8_heroBg from '../../Template/villa/Villa-8/images/heroBg.jpg';
import img_Villa8_pool from '../../Template/villa/Villa-8/images/pool.jpg';
import img_Villa8_outdoorBath from '../../Template/villa/Villa-8/images/outdoorBath.jpg';
import img_Villa8_breakfast from '../../Template/villa/Villa-8/images/breakfast.jpg';
import img_Villa8_bedroom from '../../Template/villa/Villa-8/images/bedroom.jpg';
import img_Villa8_beach from '../../Template/villa/Villa-8/images/beach.jpg';
import img_Villa8_diningTerrace from '../../Template/villa/Villa-8/images/diningTerrace.jpg';
import img_Villa8_boatDock from '../../Template/villa/Villa-8/images/boatDock.jpg';
import img_Villa8_basketBoat from '../../Template/villa/Villa-8/images/basketBoat.jpg';
import img_Villa9_card from '../../Template/villa/Villa-9/images/card.jpg';
import img_Villa9_bedroom from '../../Template/villa/Villa-9/images/bedroom.jpg';
import img_Villa9_dragonBridge from '../../Template/villa/Villa-9/images/dragonBridge.jpg';
import img_Villa9_heroBg from '../../Template/villa/Villa-9/images/heroBg.jpg';
import img_Villa9_loftSuite from '../../Template/villa/Villa-9/images/loftSuite.jpg';
import img_Villa9_rooftopPool from '../../Template/villa/Villa-9/images/rooftopPool.jpg';
import img_Villa9_streetCafe from '../../Template/villa/Villa-9/images/streetCafe.jpg';
import img_Villa10_card from '../../Template/villa/Villa-10/images/card.jpg';
import img_Villa10_bathroom from '../../Template/villa/Villa-10/images/bathroom.jpg';
import img_Villa10_diningArea from '../../Template/villa/Villa-10/images/diningArea.jpg';
import img_Villa10_heroBg from '../../Template/villa/Villa-10/images/heroBg.jpg';
import img_Villa10_riceField from '../../Template/villa/Villa-10/images/riceField.jpg';
import img_Villa10_tentRow from '../../Template/villa/Villa-10/images/tentRow.jpg';
import img_Villa11_card from '../../Template/villa/Villa-11/images/card.jpg';
import img_Villa11_dragonBridge from '../../Template/villa/Villa-11/images/dragonBridge.jpg';
import img_Villa11_heroBg from '../../Template/villa/Villa-11/images/heroBg.jpg';
import img_Villa11_kitchen from '../../Template/villa/Villa-11/images/kitchen.jpg';
import img_Villa11_restSpace from '../../Template/villa/Villa-11/images/restSpace.jpg';
import img_Villa11_rooftop from '../../Template/villa/Villa-11/images/rooftop.jpg';
import img_Villa11_room1 from '../../Template/villa/Villa-11/images/room1.jpg';
import img_Villa11_room2 from '../../Template/villa/Villa-11/images/room2.jpg';
import img_Villa11_room3 from '../../Template/villa/Villa-11/images/room3.jpg';
import img_Villa11_teaCorner from '../../Template/villa/Villa-11/images/teaCorner.jpg';
import img_Villa12_card from '../../Template/villa/Villa-12/images/card.jpg';
import img_Villa12_bedroom from '../../Template/villa/Villa-12/images/bedroom.jpg';
import img_Villa12_hanBridge from '../../Template/villa/Villa-12/images/hanBridge.jpg';
import img_Villa12_heroBg from '../../Template/villa/Villa-12/images/heroBg.jpg';
import img_Villa12_livingRoom from '../../Template/villa/Villa-12/images/livingRoom.jpg';
import img_Villa12_pool from '../../Template/villa/Villa-12/images/pool.jpg';
import img_Villa13_card from '../../Template/villa/Villa-13/images/card.jpg';
import img_Villa13_bbqPool from '../../Template/villa/Villa-13/images/bbqPool.jpg';
import img_Villa13_beach from '../../Template/villa/Villa-13/images/beach.jpg';
import img_Villa13_bedroomSea from '../../Template/villa/Villa-13/images/bedroomSea.jpg';
import img_Villa13_heroBg from '../../Template/villa/Villa-13/images/heroBg.jpg';
import img_Villa13_infinityPool from '../../Template/villa/Villa-13/images/infinityPool.jpg';
import img_Villa13_livingRoom from '../../Template/villa/Villa-13/images/livingRoom.jpg';
import img_Villa13_outdoorBath from '../../Template/villa/Villa-13/images/outdoorBath.jpg';
import img_Villa14_card from '../../Template/villa/Villa-14/images/card.jpg';
import img_Villa14_campfire from '../../Template/villa/Villa-14/images/campfire.jpg';
import img_Villa14_glampingTent from '../../Template/villa/Villa-14/images/glampingTent.jpg';
import img_Villa14_grilledChicken from '../../Template/villa/Villa-14/images/grilledChicken.jpg';
import img_Villa14_heroBg from '../../Template/villa/Villa-14/images/heroBg.jpg';
import img_Villa14_woodCabin from '../../Template/villa/Villa-14/images/woodCabin.jpg';

export const VILLA_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'villa-1',
    name: 'Serenity Villa',
    description: 'Villa nghỉ dưỡng phong cách zen tối giản tại Phú Quốc, với hồ bơi vô cực, 4 loại phòng và khu vườn nhiệt đới yên tĩnh.',
    category: 'villa',
    price: 0,
    priceText: 'Miễn phí',
    badge: 'MỚI',
    tags: ['villa', 'homestay', 'zen', 'nghỉ dưỡng', 'Phú Quốc'],
    imageUrl: img_Villa1_card,
    component: lazy(() => import('../../Template/villa/Villa-1/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa1_heroBg },
      { key: 'roomZenGarden', label: 'Phòng Zen Garden', defaultUrl: img_Villa1_roomZenGarden },
      { key: 'roomPoolSuite', label: 'Phòng Pool Suite', defaultUrl: img_Villa1_roomPoolSuite },
      { key: 'roomFamilyVilla', label: 'Phòng Family Villa', defaultUrl: img_Villa1_roomFamilyVilla },
      { key: 'roomSkyLoft', label: 'Phòng Sky Loft', defaultUrl: img_Villa1_roomSkyLoft },
      { key: 'galleryExterior', label: 'Gallery — Ngoại thất', defaultUrl: img_Villa1_galleryExterior },
      { key: 'galleryInterior', label: 'Gallery — Nội thất', defaultUrl: img_Villa1_galleryInterior },
      { key: 'galleryArchitecture', label: 'Gallery — Kiến trúc', defaultUrl: img_Villa1_galleryArchitecture },
      { key: 'galleryPoolNight', label: 'Gallery — Hồ bơi đêm', defaultUrl: img_Villa1_galleryPoolNight },
      { key: 'welcomeTray', label: 'Ảnh khay chào đón', defaultUrl: img_Villa1_welcomeTray },
      { key: 'avatar1', label: 'Avatar khách 1', defaultUrl: img_Villa1_avatar1 },
      { key: 'avatar2', label: 'Avatar khách 2', defaultUrl: img_Villa1_avatar2 },
      { key: 'avatar3', label: 'Avatar khách 3', defaultUrl: img_Villa1_avatar3 },
    ],
  },
  {
    id: 'villa-2',
    name: 'Serenity Villa Deluxe',
    description: 'Mẫu website villa/homestay cao cấp phong cách zen tối giản, đầy đủ hạng phòng, tiện nghi, chính sách lưu trú và bản đồ đặt phòng.',
    category: 'villa',
    price: 0,
    priceText: 'Miễn phí',
    tags: ['villa', 'homestay', 'nghỉ dưỡng', 'zen', 'cao cấp'],
    imageUrl: img_Villa2_card,
    component: lazy(() => import('../../Template/villa/Villa-2/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa2_heroBg },
      { key: 'introMain', label: 'Ảnh giới thiệu chính', defaultUrl: img_Villa2_introMain },
      { key: 'introSecondary', label: 'Ảnh giới thiệu phụ', defaultUrl: img_Villa2_introSecondary },
      { key: 'highlight1', label: 'Điểm nhấn 1', defaultUrl: img_Villa2_highlight1 },
      { key: 'highlight2', label: 'Điểm nhấn 2', defaultUrl: img_Villa2_highlight2 },
      { key: 'room1', label: 'Phòng 1', defaultUrl: img_Villa2_room1 },
      { key: 'room2', label: 'Phòng 2', defaultUrl: img_Villa2_room2 },
      { key: 'room3', label: 'Phòng 3', defaultUrl: img_Villa2_room3 },
      { key: 'gallery1', label: 'Gallery 1', defaultUrl: img_Villa2_gallery1 },
      { key: 'gallery2', label: 'Gallery 2', defaultUrl: img_Villa2_gallery2 },
      { key: 'gallery3', label: 'Gallery 3', defaultUrl: img_Villa2_gallery3 },
      { key: 'gallery4', label: 'Gallery 4', defaultUrl: img_Villa2_gallery4 },
      { key: 'avatar1', label: 'Avatar khách 1', defaultUrl: img_Villa2_avatar1 },
      { key: 'avatar2', label: 'Avatar khách 2', defaultUrl: img_Villa2_avatar2 },
      { key: 'avatar3', label: 'Avatar khách 3', defaultUrl: img_Villa2_avatar3 },
    ],
  },
  {
    id: 'villa-3',
    name: 'Zenith Wilderness — Phong Nha',
    description: 'Villa biệt lập giữa rừng nguyên sinh Phong Nha, phong cách tối giản sinh thái với dịch vụ trekking, spa thảo mộc và tầm nhìn núi đá vôi hùng vĩ.',
    category: 'villa',
    price: 0,
    priceText: 'Miễn phí',
    tags: ['villa', 'homestay', 'Phong Nha', 'du lịch sinh thái', 'trekking'],
    imageUrl: img_Villa3_card,
    component: lazy(() => import('../../Template/villa/Villa-3/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa3_heroBg },
      { key: 'storyImg', label: 'Ảnh câu chuyện thương hiệu', defaultUrl: img_Villa3_storyImg },
      { key: 'room1', label: 'Phòng 1 — Forest View Bungalow', defaultUrl: img_Villa3_room1 },
      { key: 'room2', label: 'Phòng 2 — Karst Valley Suite', defaultUrl: img_Villa3_room2 },
      { key: 'room3', label: 'Phòng 3 — Riverside Villa', defaultUrl: img_Villa3_room3 },
      { key: 'room4', label: 'Phòng 4 — Cave Explorer Family Room', defaultUrl: img_Villa3_room4 },
      { key: 'gallery1', label: 'Gallery 1', defaultUrl: img_Villa3_gallery1 },
      { key: 'gallery2', label: 'Gallery 2', defaultUrl: img_Villa3_gallery2 },
      { key: 'gallery3', label: 'Gallery 3', defaultUrl: img_Villa3_gallery3 },
      { key: 'gallery4', label: 'Gallery 4', defaultUrl: img_Villa3_gallery4 },
      { key: 'avatar1', label: 'Avatar khách 1', defaultUrl: img_Villa3_avatar1 },
      { key: 'avatar2', label: 'Avatar khách 2', defaultUrl: img_Villa3_avatar2 },
      { key: 'avatar3', label: 'Avatar khách 3', defaultUrl: img_Villa3_avatar3 },
    ],
  },
  {
    id: 'villa-4',
    name: 'Rông Homestay',
    description: 'Homestay/villa lấy cảm hứng từ kiến trúc nhà Rông Tây Nguyên, kết hợp không gian núi rừng, lò sưởi đá và văn hoá cồng chiêng với tiện nghi hiện đại.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    tags: ['villa', 'homestay', 'Tây Nguyên', 'nhà Rông', 'nghỉ dưỡng núi rừng'],
    imageUrl: img_Villa4_card,
    component: lazy(() => import('../../Template/villa/Villa-4/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa4_heroBg },
      { key: 'heritageImg', label: 'Ảnh di sản văn hoá', defaultUrl: img_Villa4_heritageImg },
      { key: 'fireplaceImg', label: 'Ảnh lửa trại', defaultUrl: img_Villa4_fireplaceImg },
      { key: 'room1', label: 'Phòng 1 — Rông Bungalow Đơn', defaultUrl: img_Villa4_room1 },
      { key: 'room2', label: 'Phòng 2 — Villa Đôi Gia Đình', defaultUrl: img_Villa4_room2 },
      { key: 'room3', label: 'Phòng 3 — Suite Thác Nước', defaultUrl: img_Villa4_room3 },
      { key: 'room4', label: 'Phòng 4 — Nhà Dài Cộng Đồng', defaultUrl: img_Villa4_room4 },
      { key: 'gallery1', label: 'Gallery 1', defaultUrl: img_Villa4_gallery1 },
      { key: 'gallery2', label: 'Gallery 2', defaultUrl: img_Villa4_gallery2 },
      { key: 'gallery3', label: 'Gallery 3', defaultUrl: img_Villa4_gallery3 },
      { key: 'gallery4', label: 'Gallery 4', defaultUrl: img_Villa4_gallery4 },
      { key: 'avatar1', label: 'Avatar khách 1', defaultUrl: img_Villa4_avatar1 },
      { key: 'avatar2', label: 'Avatar khách 2', defaultUrl: img_Villa4_avatar2 },
      { key: 'avatar3', label: 'Avatar khách 3', defaultUrl: img_Villa4_avatar3 },
    ],
  },
  {
    id: 'villa-5',
    name: 'Serenity Sea-View Villa',
    description: 'Mẫu website villa/homestay hướng biển sang trọng với phòng nghỉ đa dạng, tiện nghi đầy đủ, thư viện ảnh, đánh giá khách hàng và bản đồ đặt phòng tích hợp.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    badge: 'BÁN CHẠY',
    tags: ['villa', 'homestay', 'nghỉ dưỡng', 'view biển', 'đặt phòng online'],
    imageUrl: img_Villa5_card,
    component: lazy(() => import('../../Template/villa/Villa-5/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa5_heroBg },
      { key: 'room1', label: 'Phòng 1 — Deluxe Garden Villa', defaultUrl: img_Villa5_room1 },
      { key: 'room2', label: 'Phòng 2 — Ocean Master Suite', defaultUrl: img_Villa5_room2 },
      { key: 'room3', label: 'Phòng 3 — Grand Presidential Suite', defaultUrl: img_Villa5_room3 },
      { key: 'gallery1', label: 'Gallery 1', defaultUrl: img_Villa5_gallery1 },
      { key: 'gallery2', label: 'Gallery 2', defaultUrl: img_Villa5_gallery2 },
      { key: 'gallery3', label: 'Gallery 3', defaultUrl: img_Villa5_gallery3 },
      { key: 'gallery4', label: 'Gallery 4', defaultUrl: img_Villa5_gallery4 },
      { key: 'avatar1', label: 'Avatar khách 1', defaultUrl: img_Villa5_avatar1 },
      { key: 'avatar2', label: 'Avatar khách 2', defaultUrl: img_Villa5_avatar2 },
      { key: 'avatar3', label: 'Avatar khách 3', defaultUrl: img_Villa5_avatar3 },
    ],
  },
  {
    id: 'villa-6',
    name: "H'Mong Cliff Villa",
    description: "Villa nghỉ dưỡng vách đá phong cách H'Mông giữa cao nguyên đá Đồng Văn, với hồ bơi vô cực và trekking bản địa.",
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    tags: ['villa', 'homestay', 'Hà Giang', 'nghỉ dưỡng núi', 'trekking'],
    imageUrl: img_Villa6_card,
    component: lazy(() => import('../../Template/villa/Villa-6/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa6_heroBg },
      { key: 'aboutImg', label: 'Ảnh giới thiệu', defaultUrl: img_Villa6_aboutImg },
      { key: 'room1', label: "Phòng 1 — H'Mong Suite", defaultUrl: img_Villa6_room1 },
      { key: 'room2', label: 'Phòng 2 — Valley View Room', defaultUrl: img_Villa6_room2 },
      { key: 'room3', label: 'Phòng 3 — Cliff Bungalow', defaultUrl: img_Villa6_room3 },
      { key: 'room4', label: 'Phòng 4 — Cloud Terrace Family', defaultUrl: img_Villa6_room4 },
      { key: 'gallery1', label: 'Gallery 1', defaultUrl: img_Villa6_gallery1 },
      { key: 'gallery2', label: 'Gallery 2', defaultUrl: img_Villa6_gallery2 },
      { key: 'gallery3', label: 'Gallery 3', defaultUrl: img_Villa6_gallery3 },
      { key: 'gallery4', label: 'Gallery 4', defaultUrl: img_Villa6_gallery4 },
      { key: 'avatar1', label: 'Avatar khách 1', defaultUrl: img_Villa6_avatar1 },
      { key: 'avatar2', label: 'Avatar khách 2', defaultUrl: img_Villa6_avatar2 },
      { key: 'avatar3', label: 'Avatar khách 3', defaultUrl: img_Villa6_avatar3 },
    ],
  },
  {
    id: 'villa-7',
    name: 'The Hill Villas',
    description: 'Villa đồi rừng Phong Nha với kiến trúc gỗ ấm cúng, bể bơi vô cực và trải nghiệm hoà mình vào đại ngàn xanh thẳm.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    tags: ['villa', 'homestay', 'nghỉ dưỡng', 'Phong Nha', 'đồi rừng'],
    imageUrl: img_Villa7_card,
    component: lazy(() => import('../../Template/villa/Villa-7/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa7_heroBg },
      { key: 'introImg', label: 'Ảnh giới thiệu', defaultUrl: img_Villa7_introImg },
      { key: 'roomFeatured', label: 'Phòng nổi bật — Deluxe', defaultUrl: img_Villa7_roomFeatured },
      { key: 'room1', label: 'Phòng 1 — Standard', defaultUrl: img_Villa7_room1 },
      { key: 'room2', label: 'Phòng 2 — Family', defaultUrl: img_Villa7_room2 },
      { key: 'room3', label: 'Phòng 3 — Nguyên villa', defaultUrl: img_Villa7_room3 },
      { key: 'amenitiesImg', label: 'Ảnh tiện nghi', defaultUrl: img_Villa7_amenitiesImg },
      { key: 'gallery1', label: 'Gallery 1', defaultUrl: img_Villa7_gallery1 },
      { key: 'gallery2', label: 'Gallery 2', defaultUrl: img_Villa7_gallery2 },
      { key: 'gallery3', label: 'Gallery 3', defaultUrl: img_Villa7_gallery3 },
      { key: 'gallery4', label: 'Gallery 4', defaultUrl: img_Villa7_gallery4 },
      { key: 'avatar1', label: 'Avatar khách 1', defaultUrl: img_Villa7_avatar1 },
      { key: 'avatar2', label: 'Avatar khách 2', defaultUrl: img_Villa7_avatar2 },
      { key: 'avatar3', label: 'Avatar khách 3', defaultUrl: img_Villa7_avatar3 },
    ],
  },
  {
    id: 'villa-8',
    name: 'Bãi Dừa Villa — Hội An',
    description: 'Cụm villa ven biển Cửa Đại giữa rừng dừa Bảy Mẫu Hội An, tông xanh biển thanh lịch: 4 căn villa kèm ảnh và giá, khoảng cách tới điểm tham quan, đặt phòng qua Zalo và bản đồ chỉ đường.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    badge: 'MỚI',
    tags: ['villa', 'homestay', 'Hội An', 'view biển', 'rừng dừa'],
    imageUrl: img_Villa8_card,
    component: lazy(() => import('../../Template/villa/Villa-8/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa8_heroBg },
      { key: 'villa1Main', label: 'Villa 1 — Ảnh chính', defaultUrl: img_Villa8_pool },
      { key: 'villa1Sub1', label: 'Villa 1 — Ảnh phụ 1', defaultUrl: img_Villa8_outdoorBath },
      { key: 'villa1Sub2', label: 'Villa 1 — Ảnh phụ 2', defaultUrl: img_Villa8_breakfast },
      { key: 'villa2Main', label: 'Villa 2 — Ảnh chính', defaultUrl: img_Villa8_bedroom },
      { key: 'villa2Sub1', label: 'Villa 2 — Ảnh phụ 1', defaultUrl: img_Villa8_beach },
      { key: 'villa2Sub2', label: 'Villa 2 — Ảnh phụ 2', defaultUrl: img_Villa8_diningTerrace },
      { key: 'villa3Main', label: 'Villa 3 — Ảnh chính', defaultUrl: img_Villa8_boatDock },
      { key: 'villa3Sub1', label: 'Villa 3 — Ảnh phụ 1', defaultUrl: img_Villa8_basketBoat },
      { key: 'villa3Sub2', label: 'Villa 3 — Ảnh phụ 2', defaultUrl: img_Villa8_heroBg },
      { key: 'villa4Main', label: 'Villa 4 — Ảnh chính', defaultUrl: img_Villa8_diningTerrace },
      { key: 'villa4Sub1', label: 'Villa 4 — Ảnh phụ 1', defaultUrl: img_Villa8_pool },
      { key: 'villa4Sub2', label: 'Villa 4 — Ảnh phụ 2', defaultUrl: img_Villa8_bedroom },
      { key: 'gallery1', label: 'Gallery 1 — Ảnh lớn', defaultUrl: img_Villa8_beach },
      { key: 'gallery2', label: 'Gallery 2', defaultUrl: img_Villa8_pool },
      { key: 'gallery3', label: 'Gallery 3', defaultUrl: img_Villa8_basketBoat },
      { key: 'gallery4', label: 'Gallery 4', defaultUrl: img_Villa8_bedroom },
      { key: 'gallery5', label: 'Gallery 5', defaultUrl: img_Villa8_boatDock },
      { key: 'gallery6', label: 'Gallery 6', defaultUrl: img_Villa8_outdoorBath },
      { key: 'gallery7', label: 'Gallery 7', defaultUrl: img_Villa8_breakfast },
      { key: 'gallery8', label: 'Gallery 8', defaultUrl: img_Villa8_diningTerrace },
    ],
  },
  {
    id: 'villa-9',
    name: 'An Thượng Urban Villa — Đà Nẵng',
    description: 'Villa phố thị hiện đại ở khu phố Tây An Thượng, tông navy đêm và vàng Cầu Rồng: 3 hạng phòng, nhịp sống phố xá về đêm, khoảng cách tới biển Mỹ Khê, đặt phòng qua Zalo.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    badge: 'MỚI',
    tags: ['villa', 'homestay', 'Đà Nẵng', 'phố thị', 'workation'],
    imageUrl: img_Villa9_card,
    component: lazy(() => import('../../Template/villa/Villa-9/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa9_heroBg },
      { key: 'space1', label: 'Phòng 1 — Urban Loft Suite', defaultUrl: img_Villa9_loftSuite },
      { key: 'space2', label: 'Phòng 2 — Skyline Pool Villa', defaultUrl: img_Villa9_rooftopPool },
      { key: 'space3', label: 'Phòng 3 — Nguyên căn', defaultUrl: img_Villa9_bedroom },
      { key: 'street1', label: 'Phố xá — Cầu Rồng', defaultUrl: img_Villa9_dragonBridge },
      { key: 'street2', label: 'Phố xá — Phố đi bộ', defaultUrl: img_Villa9_streetCafe },
    ],
  },
  {
    id: 'villa-10',
    name: 'Hòa Bắc Field Camp — Đà Nẵng',
    description: 'Khu cắm trại glamping bên đồng lúa Hòa Bắc, tông đất nung và xanh rêu: dãy lều trên bãi cỏ 5.000m², bàn ăn sinh hoạt chung, nhà tắm riêng, 3 khu lều kèm giá.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    badge: 'MỚI',
    tags: ['glamping', 'cắm trại', 'Đà Nẵng', 'đồng lúa', 'teambuilding'],
    imageUrl: img_Villa10_card,
    component: lazy(() => import('../../Template/villa/Villa-10/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa10_heroBg },
      { key: 'storyMain', label: 'Câu chuyện — Ảnh lớn', defaultUrl: img_Villa10_tentRow },
      { key: 'storyInset', label: 'Câu chuyện — Ảnh nhỏ chồng lớp', defaultUrl: img_Villa10_riceField },
      { key: 'facility1', label: 'Tiện ích — Bàn ăn sinh hoạt', defaultUrl: img_Villa10_diningArea },
      { key: 'facility2', label: 'Tiện ích — Nhà tắm riêng', defaultUrl: img_Villa10_bathroom },
      { key: 'zone1', label: 'Khu lều 1', defaultUrl: img_Villa10_tentRow },
      { key: 'zone2', label: 'Khu lều 2', defaultUrl: img_Villa10_riceField },
      { key: 'zone3', label: 'Khu lều 3', defaultUrl: img_Villa10_heroBg },
    ],
  },
  {
    id: 'villa-11',
    name: 'Hàn Giang Homestay — Gần Cầu Rồng',
    description: 'Homestay bờ sông Hàn gần Cầu Rồng, trọng tâm thư viện ảnh thực tế có chú thích, ảnh phòng nghỉ, đánh giá khách và khung liên hệ cạnh bản đồ.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    badge: 'MỚI',
    tags: ['homestay', 'Đà Nẵng', 'sông Hàn', 'Cầu Rồng', 'gallery'],
    imageUrl: img_Villa11_card,
    component: lazy(() => import('../../Template/villa/Villa-11/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa11_heroBg },
      { key: 'gallery1', label: 'Gallery 1 — Ảnh lớn', defaultUrl: img_Villa11_dragonBridge },
      { key: 'gallery2', label: 'Gallery 2', defaultUrl: img_Villa11_teaCorner },
      { key: 'gallery3', label: 'Gallery 3', defaultUrl: img_Villa11_kitchen },
      { key: 'gallery4', label: 'Gallery 4', defaultUrl: img_Villa11_rooftop },
      { key: 'gallery5', label: 'Gallery 5', defaultUrl: img_Villa11_restSpace },
      { key: 'gallery6', label: 'Gallery 6 — Dải ngang', defaultUrl: img_Villa11_heroBg },
      { key: 'room1', label: 'Phòng 1', defaultUrl: img_Villa11_room1 },
      { key: 'room2', label: 'Phòng 2', defaultUrl: img_Villa11_room2 },
      { key: 'room3', label: 'Phòng 3', defaultUrl: img_Villa11_room3 },
    ],
  },
  {
    id: 'villa-12',
    name: 'Hàn River Black Villa — Đà Nẵng',
    description: 'Biệt thự nguyên căn kiến trúc đen tối giản với hồ bơi riêng gần Cầu Sông Hàn: bento ảnh không gian, 4 điểm nổi bật, khoảng cách và đặt villa qua Zalo.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    badge: 'MỚI',
    tags: ['villa', 'Đà Nẵng', 'hồ bơi riêng', 'nguyên căn', 'kiến trúc hiện đại'],
    imageUrl: img_Villa12_card,
    component: lazy(() => import('../../Template/villa/Villa-12/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa12_heroBg },
      { key: 'pool', label: 'Hồ bơi — Ảnh lớn', defaultUrl: img_Villa12_pool },
      { key: 'livingRoom', label: 'Phòng khách', defaultUrl: img_Villa12_livingRoom },
      { key: 'bedroom', label: 'Phòng ngủ', defaultUrl: img_Villa12_bedroom },
      { key: 'hanBridge', label: 'Cầu Sông Hàn', defaultUrl: img_Villa12_hanBridge },
    ],
  },
  {
    id: 'villa-13',
    name: 'Mỹ Khê Ocean Villa — Đà Nẵng',
    description: 'Cụm villa mặt biển Mỹ Khê tông xanh biển thanh lịch: 4 căn villa kèm ảnh và giá, gallery bento, khoảng cách tới sân bay, đặt phòng qua Zalo và bản đồ.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    badge: 'MỚI',
    tags: ['villa', 'Đà Nẵng', 'view biển', 'Mỹ Khê', 'hồ bơi vô cực'],
    imageUrl: img_Villa13_card,
    component: lazy(() => import('../../Template/villa/Villa-13/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa13_heroBg },
      { key: 'villa1Main', label: 'Villa 1 — Ảnh chính', defaultUrl: img_Villa13_infinityPool },
      { key: 'villa1Sub1', label: 'Villa 1 — Ảnh phụ 1', defaultUrl: img_Villa13_bedroomSea },
      { key: 'villa1Sub2', label: 'Villa 1 — Ảnh phụ 2', defaultUrl: img_Villa13_outdoorBath },
      { key: 'villa2Main', label: 'Villa 2 — Ảnh chính', defaultUrl: img_Villa13_bedroomSea },
      { key: 'villa2Sub1', label: 'Villa 2 — Ảnh phụ 1', defaultUrl: img_Villa13_beach },
      { key: 'villa2Sub2', label: 'Villa 2 — Ảnh phụ 2', defaultUrl: img_Villa13_livingRoom },
      { key: 'villa3Main', label: 'Villa 3 — Ảnh chính', defaultUrl: img_Villa13_livingRoom },
      { key: 'villa3Sub1', label: 'Villa 3 — Ảnh phụ 1', defaultUrl: img_Villa13_bbqPool },
      { key: 'villa3Sub2', label: 'Villa 3 — Ảnh phụ 2', defaultUrl: img_Villa13_heroBg },
      { key: 'villa4Main', label: 'Villa 4 — Ảnh chính', defaultUrl: img_Villa13_bbqPool },
      { key: 'villa4Sub1', label: 'Villa 4 — Ảnh phụ 1', defaultUrl: img_Villa13_infinityPool },
      { key: 'villa4Sub2', label: 'Villa 4 — Ảnh phụ 2', defaultUrl: img_Villa13_bedroomSea },
      { key: 'gallery1', label: 'Gallery 1 — Ảnh lớn', defaultUrl: img_Villa13_beach },
      { key: 'gallery2', label: 'Gallery 2', defaultUrl: img_Villa13_infinityPool },
      { key: 'gallery3', label: 'Gallery 3', defaultUrl: img_Villa13_bedroomSea },
      { key: 'gallery4', label: 'Gallery 4', defaultUrl: img_Villa13_livingRoom },
      { key: 'gallery5', label: 'Gallery 5', defaultUrl: img_Villa13_outdoorBath },
    ],
  },
  {
    id: 'villa-14',
    name: 'Thông Reo Camp & Homestay — Măng Đen',
    description: 'Lều glamping và nhà gỗ giữa rừng thông Măng Đen, tông rừng và lửa trại: 2 loại chỗ ở kèm giá, đêm đốt lửa & gà nướng cơm lam, đánh giá và bản đồ.',
    category: 'villa',
    price: 300000,
    priceText: '300,000đ',
    badge: 'MỚI',
    tags: ['homestay', 'glamping', 'Tây Nguyên', 'Măng Đen', 'rừng thông'],
    imageUrl: img_Villa14_card,
    component: lazy(() => import('../../Template/villa/Villa-14/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Villa14_heroBg },
      { key: 'stay1', label: 'Chỗ ở 1 — Lều Glamping', defaultUrl: img_Villa14_glampingTent },
      { key: 'stay2', label: 'Chỗ ở 2 — Nhà gỗ', defaultUrl: img_Villa14_woodCabin },
      { key: 'evening1', label: 'Buổi tối — Đốt lửa trại', defaultUrl: img_Villa14_campfire },
      { key: 'evening2', label: 'Buổi tối — Gà nướng cơm lam', defaultUrl: img_Villa14_grilledChicken },
    ],
  },
];
