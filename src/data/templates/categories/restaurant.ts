/**
 * Category: restaurant — xem src/data/Template/restaurant/README.md
 */
import { lazy } from 'react';
import type { TemplateDefinition } from '../types';

import img_Restaurant1_card from '../../Template/restaurant/Restaurant-1/images/card.jpg';
import img_Restaurant1_hero from '../../Template/restaurant/Restaurant-1/images/hero.jpg';
import img_Restaurant2_card from '../../Template/restaurant/Restaurant-2/images/card.png';
import img_Restaurant2_hero from '../../Template/restaurant/Restaurant-2/images/hero.png';
import img_Restaurant2_about from '../../Template/restaurant/Restaurant-2/images/about.png';
import img_Restaurant2_menu0 from '../../Template/restaurant/Restaurant-2/images/menu0.png';
import img_Restaurant2_menu1 from '../../Template/restaurant/Restaurant-2/images/menu1.png';
import img_Restaurant2_menu2 from '../../Template/restaurant/Restaurant-2/images/menu2.png';
import img_Restaurant2_menu3 from '../../Template/restaurant/Restaurant-2/images/menu3.png';
import img_Restaurant2_avatar0 from '../../Template/restaurant/Restaurant-2/images/avatar0.png';
import img_Restaurant2_avatar1 from '../../Template/restaurant/Restaurant-2/images/avatar1.png';
import img_Restaurant2_avatar2 from '../../Template/restaurant/Restaurant-2/images/avatar2.png';
import img_Restaurant2_map from '../../Template/restaurant/Restaurant-2/images/map.png';
import img_Restaurant3_card from '../../Template/restaurant/Restaurant-3/images/card.jpg';
import img_Restaurant4_card from '../../Template/restaurant/Restaurant-4/images/card.jpg';
import img_Restaurant5_card from '../../Template/restaurant/Restaurant-5/images/card.jpg';
import img_Restaurant6_card from '../../Template/restaurant/Restaurant-6/images/card.jpg';
import img_Restaurant3_hero from '../../Template/restaurant/Restaurant-3/images/hero.jpg';
import img_Restaurant3_broth from '../../Template/restaurant/Restaurant-3/images/broth.jpg';
import img_Restaurant3_wagyu from '../../Template/restaurant/Restaurant-3/images/wagyu.jpg';
import img_Restaurant3_seafood from '../../Template/restaurant/Restaurant-3/images/seafood.jpg';
import img_Restaurant3_private from '../../Template/restaurant/Restaurant-3/images/private.jpg';
import img_Restaurant3_group from '../../Template/restaurant/Restaurant-3/images/group.jpg';
import img_Restaurant3_terrace from '../../Template/restaurant/Restaurant-3/images/terrace.jpg';
import img_Restaurant3_map from '../../Template/restaurant/Restaurant-3/images/map.jpg';
import img_Restaurant4_heroBg from '../../Template/restaurant/Restaurant-4/images/heroBg.jpg';
import img_Restaurant4_menuFeatured from '../../Template/restaurant/Restaurant-4/images/menuFeatured.jpg';
import img_Restaurant4_spaceMain from '../../Template/restaurant/Restaurant-4/images/spaceMain.jpg';
import img_Restaurant4_spaceWok from '../../Template/restaurant/Restaurant-4/images/spaceWok.jpg';
import img_Restaurant4_spaceTea from '../../Template/restaurant/Restaurant-4/images/spaceTea.jpg';
import img_Restaurant4_spaceDecor from '../../Template/restaurant/Restaurant-4/images/spaceDecor.jpg';
import img_Restaurant4_mapImg from '../../Template/restaurant/Restaurant-4/images/mapImg.jpg';
import img_Restaurant5_heroBg from '../../Template/restaurant/Restaurant-5/images/heroBg.jpg';
import img_Restaurant5_bentoFlavor from '../../Template/restaurant/Restaurant-5/images/bentoFlavor.jpg';
import img_Restaurant5_bentoSpace from '../../Template/restaurant/Restaurant-5/images/bentoSpace.jpg';
import img_Restaurant5_menu1 from '../../Template/restaurant/Restaurant-5/images/menu1.jpg';
import img_Restaurant5_menu2 from '../../Template/restaurant/Restaurant-5/images/menu2.jpg';
import img_Restaurant5_menu3 from '../../Template/restaurant/Restaurant-5/images/menu3.jpg';
import img_Restaurant5_paymentVisa from '../../Template/restaurant/Restaurant-5/images/paymentVisa.jpg';
import img_Restaurant5_paymentMc from '../../Template/restaurant/Restaurant-5/images/paymentMc.jpg';
import img_Restaurant6_heroBg from '../../Template/restaurant/Restaurant-6/images/heroBg.jpg';
import img_Restaurant6_cat0 from '../../Template/restaurant/Restaurant-6/images/cat0.jpg';
import img_Restaurant6_cat1 from '../../Template/restaurant/Restaurant-6/images/cat1.jpg';
import img_Restaurant6_cat2 from '../../Template/restaurant/Restaurant-6/images/cat2.jpg';
import img_Restaurant6_signature from '../../Template/restaurant/Restaurant-6/images/signature.jpg';
import img_Restaurant6_chef0 from '../../Template/restaurant/Restaurant-6/images/chef0.jpg';
import img_Restaurant6_chef1 from '../../Template/restaurant/Restaurant-6/images/chef1.jpg';
import img_Restaurant6_chef2 from '../../Template/restaurant/Restaurant-6/images/chef2.jpg';
import img_Restaurant6_map from '../../Template/restaurant/Restaurant-6/images/map.jpg';
import img_Restaurant7_menuHighlight from '../../Template/restaurant/Restaurant-7/images/menuHighlight.jpg';
import img_Restaurant7_mapFallback from '../../Template/restaurant/Restaurant-7/images/mapFallback.jpg';
import img_Restaurant7_card from '../../Template/restaurant/Restaurant-7/images/card.jpg';
import img_Restaurant7_hero from '../../Template/restaurant/Restaurant-7/images/hero.jpg';
import img_Restaurant7_story from '../../Template/restaurant/Restaurant-7/images/story.jpg';
import img_Restaurant8_card from '../../Template/restaurant/Restaurant-8/images/card.jpg';
import img_Restaurant8_campfire from '../../Template/restaurant/Restaurant-8/images/campfire.jpg';
import img_Restaurant8_chicken from '../../Template/restaurant/Restaurant-8/images/chicken.jpg';
import img_Restaurant8_grill from '../../Template/restaurant/Restaurant-8/images/grill.jpg';
import img_Restaurant8_heroBg from '../../Template/restaurant/Restaurant-8/images/heroBg.jpg';
import img_Restaurant8_hotpot from '../../Template/restaurant/Restaurant-8/images/hotpot.jpg';
import img_Restaurant8_interior from '../../Template/restaurant/Restaurant-8/images/interior.jpg';
import img_Restaurant8_pork from '../../Template/restaurant/Restaurant-8/images/pork.jpg';
import img_Restaurant8_riceWine from '../../Template/restaurant/Restaurant-8/images/riceWine.jpg';
import img_Restaurant8_terrace from '../../Template/restaurant/Restaurant-8/images/terrace.jpg';
import img_Restaurant9_card from '../../Template/restaurant/Restaurant-9/images/card.jpg';
import img_Restaurant9_heroBg from '../../Template/restaurant/Restaurant-9/images/heroBg.jpg';
import img_Restaurant9_meditationHall from '../../Template/restaurant/Restaurant-9/images/meditationHall.jpg';
import img_Restaurant9_mushroomHotpot from '../../Template/restaurant/Restaurant-9/images/mushroomHotpot.jpg';
import img_Restaurant9_teaPorch from '../../Template/restaurant/Restaurant-9/images/teaPorch.jpg';
import img_Restaurant9_veganTray from '../../Template/restaurant/Restaurant-9/images/veganTray.jpg';
import img_Restaurant10_card from '../../Template/restaurant/Restaurant-10/images/card.jpg';
import img_Restaurant10_cheers from '../../Template/restaurant/Restaurant-10/images/cheers.jpg';
import img_Restaurant10_frontage from '../../Template/restaurant/Restaurant-10/images/frontage.jpg';
import img_Restaurant10_grillStation from '../../Template/restaurant/Restaurant-10/images/grillStation.jpg';
import img_Restaurant10_grilledSeafood from '../../Template/restaurant/Restaurant-10/images/grilledSeafood.jpg';
import img_Restaurant10_heroBg from '../../Template/restaurant/Restaurant-10/images/heroBg.jpg';
import img_Restaurant10_hotpotBeer from '../../Template/restaurant/Restaurant-10/images/hotpotBeer.jpg';
import img_Restaurant10_liveSeafood from '../../Template/restaurant/Restaurant-10/images/liveSeafood.jpg';
import img_Restaurant10_menuPage1 from '../../Template/restaurant/Restaurant-10/images/menuPage1.jpg';
import img_Restaurant10_menuPage2 from '../../Template/restaurant/Restaurant-10/images/menuPage2.jpg';
import img_Restaurant10_space from '../../Template/restaurant/Restaurant-10/images/space.jpg';
import img_Restaurant10_tanks from '../../Template/restaurant/Restaurant-10/images/tanks.jpg';
import img_Restaurant11_card from '../../Template/restaurant/Restaurant-11/images/card.jpg';
import img_Restaurant11_beerTower from '../../Template/restaurant/Restaurant-11/images/beerTower.jpg';
import img_Restaurant11_cozyCorner from '../../Template/restaurant/Restaurant-11/images/cozyCorner.jpg';
import img_Restaurant11_entrance from '../../Template/restaurant/Restaurant-11/images/entrance.jpg';
import img_Restaurant11_gardenBar from '../../Template/restaurant/Restaurant-11/images/gardenBar.jpg';
import img_Restaurant11_grill from '../../Template/restaurant/Restaurant-11/images/grill.jpg';
import img_Restaurant11_heroBg from '../../Template/restaurant/Restaurant-11/images/heroBg.jpg';
import img_Restaurant11_heroSide from '../../Template/restaurant/Restaurant-11/images/heroSide.jpg';
import img_Restaurant11_longTable from '../../Template/restaurant/Restaurant-11/images/longTable.jpg';
import img_Restaurant11_ribs from '../../Template/restaurant/Restaurant-11/images/ribs.jpg';
import img_Restaurant12_card from '../../Template/restaurant/Restaurant-12/images/card.jpg';
import img_Restaurant12_charcoalPlatter from '../../Template/restaurant/Restaurant-12/images/charcoalPlatter.jpg';
import img_Restaurant12_courtyard from '../../Template/restaurant/Restaurant-12/images/courtyard.jpg';
import img_Restaurant12_heroBg from '../../Template/restaurant/Restaurant-12/images/heroBg.jpg';
import img_Restaurant12_lampCabinet from '../../Template/restaurant/Restaurant-12/images/lampCabinet.jpg';
import img_Restaurant12_riceWineJar from '../../Template/restaurant/Restaurant-12/images/riceWineJar.jpg';

export const RESTAURANT_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'restaurant-1',
    name: 'Phố Ẩm Thực',
    description: 'Giao diện ấm cúng tông nâu gỗ cho nhà hàng Việt Nam truyền thống. Hero fullscreen với overlay, menu 6 món đặc sắc dạng card, info bar nâu sang trọng. Phù hợp quán ăn, nhà hàng gia đình.',
    category: 'restaurant',
    badge: 'MỚI',
    tags: ['Nhà Hàng', 'Ẩm Thực Việt', 'Đặt Bàn'],
    imageUrl: img_Restaurant1_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-1/index')),
    imageSlots: [
      { key: 'hero', label: 'Ảnh Hero', defaultUrl: img_Restaurant1_hero },
    ],
  },

  {
    id: 'restaurant-2',
    name: 'Bếp Việt Premium',
    description: 'Nhà hàng cao cấp phong cách corporate hiện đại. Hero fullscreen thanh lịch, menu bento 4 món đặc sắc, đánh giá khách hàng dạng glassmorphism, form đặt bàn đầy đủ kèm bản đồ. Hỗ trợ sẵn 4 ngôn ngữ Việt/Anh/Trung/Hàn.',
    category: 'restaurant',
    badge: 'MỚI',
    tags: ['Nhà Hàng Cao Cấp', 'Form Đặt Bàn', '4 Ngôn Ngữ'],
    imageUrl: img_Restaurant2_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-2/index')),
    imageSlots: [
      { key: 'hero',     label: 'Ảnh nền Hero',      defaultUrl: img_Restaurant2_hero },
      { key: 'about',    label: 'Ảnh giới thiệu',    defaultUrl: img_Restaurant2_about },
      { key: 'menu_0',   label: 'Món 1 (Phở Bò)',    defaultUrl: img_Restaurant2_menu0 },
      { key: 'menu_1',   label: 'Món 2 (Gỏi Cuốn)',  defaultUrl: img_Restaurant2_menu1 },
      { key: 'menu_2',   label: 'Món 3 (Chả Cá)',    defaultUrl: img_Restaurant2_menu2 },
      { key: 'menu_3',   label: 'Món 4 (Chè Sen)',   defaultUrl: img_Restaurant2_menu3 },
      { key: 'avatar_0', label: 'Avatar đánh giá 1', defaultUrl: img_Restaurant2_avatar0 },
      { key: 'avatar_1', label: 'Avatar đánh giá 2', defaultUrl: img_Restaurant2_avatar1 },
      { key: 'avatar_2', label: 'Avatar đánh giá 3', defaultUrl: img_Restaurant2_avatar2 },
      { key: 'map',      label: 'Ảnh bản đồ',        defaultUrl: img_Restaurant2_map },
    ],
  },
  {
    id: 'restaurant-3',
    name: 'Sizzling Hearth',
    description: 'Trải nghiệm hương vị lẩu truyền thống tinh tế trong không gian hiện đại và ấm cúng.',
    category: 'restaurant',
    tags: ["RESTAURANT","Thực Đơn","Bản Đồ","Đánh Giá","Đặt Lịch"],
    imageUrl: img_Restaurant3_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-3/index')),
    imageSlots: [
        {
              "key": "hero",
              "label": "Ảnh Hero",
              "defaultUrl": img_Restaurant3_hero
        },
        {
              "key": "broth",
              "label": "broth",
              "defaultUrl": img_Restaurant3_broth
        },
        {
              "key": "wagyu",
              "label": "wagyu",
              "defaultUrl": img_Restaurant3_wagyu
        },
        {
              "key": "seafood",
              "label": "seafood",
              "defaultUrl": img_Restaurant3_seafood
        },
        {
              "key": "private",
              "label": "private",
              "defaultUrl": img_Restaurant3_private
        },
        {
              "key": "group",
              "label": "group",
              "defaultUrl": img_Restaurant3_group
        },
        {
              "key": "terrace",
              "label": "terrace",
              "defaultUrl": img_Restaurant3_terrace
        },
        {
              "key": "map",
              "label": "Ảnh Bản Đồ",
              "defaultUrl": img_Restaurant3_map
        }
  ],
  },
  {
    id: 'restaurant-4',
    name: 'Siam Street Food',
    description: 'Đưa bạn đến những con hẻm rực rỡ ánh đèn neon tại Bangkok, nơi những chảo hủ tiếu nghi ngút khói và hương vị cay nồng quyến rũ.',
    category: 'restaurant',
    badge: 'MỚI',
    tags: ["RESTAURANT","Thực Đơn","Bản Đồ","Đánh Giá"],
    imageUrl: img_Restaurant4_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-4/index')),
    imageSlots: [
        {
              "key": "heroBg",
              "label": "Ảnh Nền",
              "defaultUrl": img_Restaurant4_heroBg
        },
        {
              "key": "menuFeatured",
              "label": "Ảnh Món Featured",
              "defaultUrl": img_Restaurant4_menuFeatured
        },
        {
              "key": "spaceMain",
              "label": "spaceMain",
              "defaultUrl": img_Restaurant4_spaceMain
        },
        {
              "key": "spaceWok",
              "label": "spaceWok",
              "defaultUrl": img_Restaurant4_spaceWok
        },
        {
              "key": "spaceTea",
              "label": "spaceTea",
              "defaultUrl": img_Restaurant4_spaceTea
        },
        {
              "key": "spaceDecor",
              "label": "spaceDecor",
              "defaultUrl": img_Restaurant4_spaceDecor
        },
        {
              "key": "mapImg",
              "label": "Ảnh Bản Đồ",
              "defaultUrl": img_Restaurant4_mapImg
        }
  ],
  },
  {
    id: 'restaurant-5',
    name: 'Golden Lotus Dining',
    description: 'Nơi nghệ thuật ẩm thực Thái Lan giao thoa với sự thanh tao của không gian hiện đại. Trải nghiệm hương vị tinh hoa được chế tác từ nguyên liệu thuần khiết nhất.',
    category: 'restaurant',
    tags: ["RESTAURANT","Thực Đơn","Bản Đồ","Đánh Giá","Đặt Lịch"],
    imageUrl: img_Restaurant5_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-5/index')),
    imageSlots: [
        {
              "key": "heroBg",
              "label": "Ảnh Nền",
              "defaultUrl": img_Restaurant5_heroBg
        },
        {
              "key": "bentoFlavor",
              "label": "bentoFlavor",
              "defaultUrl": img_Restaurant5_bentoFlavor
        },
        {
              "key": "bentoSpace",
              "label": "bentoSpace",
              "defaultUrl": img_Restaurant5_bentoSpace
        },
        {
              "key": "menu1",
              "label": "Ảnh Món 1",
              "defaultUrl": img_Restaurant5_menu1
        },
        {
              "key": "menu2",
              "label": "Ảnh Món 2",
              "defaultUrl": img_Restaurant5_menu2
        },
        {
              "key": "menu3",
              "label": "Ảnh Món 3",
              "defaultUrl": img_Restaurant5_menu3
        },
        {
              "key": "paymentVisa",
              "label": "paymentVisa",
              "defaultUrl": img_Restaurant5_paymentVisa
        },
        {
              "key": "paymentMc",
              "label": "paymentMc",
              "defaultUrl": img_Restaurant5_paymentMc
        }
  ],
  },
  {
    id: 'restaurant-6',
    name: 'Siam Teak House',
    description: 'Trải nghiệm không gian sang trọng với nội thất gỗ Teak chạm khắc thủ công, nơi mỗi món ăn là một tác phẩm nghệ thuật truyền thống.',
    category: 'restaurant',
    badge: 'MỚI',
    tags: ["RESTAURANT","Thực Đơn","Bản Đồ","Đánh Giá","Đặt Lịch"],
    imageUrl: img_Restaurant6_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-6/index')),
    imageSlots: [
        {
              "key": "heroBg",
              "label": "Ảnh Nền",
              "defaultUrl": img_Restaurant6_heroBg
        },
        {
              "key": "cat_0",
              "label": "cat_0",
              "defaultUrl": img_Restaurant6_cat0
        },
        {
              "key": "cat_1",
              "label": "cat_1",
              "defaultUrl": img_Restaurant6_cat1
        },
        {
              "key": "cat_2",
              "label": "cat_2",
              "defaultUrl": img_Restaurant6_cat2
        },
        {
              "key": "signature",
              "label": "signature",
              "defaultUrl": img_Restaurant6_signature
        },
        {
              "key": "chef_0",
              "label": "chef_0",
              "defaultUrl": img_Restaurant6_chef0
        },
        {
              "key": "chef_1",
              "label": "chef_1",
              "defaultUrl": img_Restaurant6_chef1
        },
        {
              "key": "chef_2",
              "label": "chef_2",
              "defaultUrl": img_Restaurant6_chef2
        },
        {
              "key": "map",
              "label": "Ảnh Bản Đồ",
              "defaultUrl": img_Restaurant6_map
        }
  ],
  },
  {
    id: 'restaurant-7',
    name: 'Crimson Sushi',
    description: 'Mỗi miếng sushi tại Crimson là một tác phẩm điêu khắc tinh vi, nơi sự tươi ngon của đại dương hòa quyện cùng kỹ thuật bậc thầy của các nghệ nhân.',
    category: 'restaurant',
    tags: ["RESTAURANT","Thực Đơn","Bản Đồ","Đánh Giá"],
    imageUrl: img_Restaurant7_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-7/index')),
    imageSlots: [
        {
              "key": "hero",
              "label": "Ảnh Hero",
              "defaultUrl": img_Restaurant7_hero
        },
        {
              "key": "story",
              "label": "story",
              "defaultUrl": img_Restaurant7_story
        },
        {
              "key": "menuHighlight",
              "label": "Ảnh Món Highlight",
              "defaultUrl": img_Restaurant7_menuHighlight
        },
        {
              "key": "mapFallback",
              "label": "Ảnh Bản Đồ",
              "defaultUrl": img_Restaurant7_mapFallback
        }
  ],
  },
  {
    id: 'restaurant-8',
    name: 'Bếp Lửa Phố Núi — Quán Nướng',
    description: 'Quán nướng phố núi với gà đồi nướng lu, heo tộc nướng giòn, lẩu & rượu cần: món đinh so le ảnh/chữ, thực đơn bảng than 4 nhóm, combo nhóm, đêm lửa trại và đặt bàn qua Zalo.',
    category: 'restaurant',
    badge: 'MỚI',
    tags: ['nhà hàng', 'quán nướng', 'Đà Lạt', 'combo nhóm', 'thực đơn'],
    imageUrl: img_Restaurant8_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-8/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Restaurant8_heroBg },
      { key: 'signature1', label: 'Món đinh 1', defaultUrl: img_Restaurant8_chicken },
      { key: 'signature2', label: 'Món đinh 2', defaultUrl: img_Restaurant8_pork },
      { key: 'menuPhoto1', label: 'Ảnh thực đơn 1', defaultUrl: img_Restaurant8_grill },
      { key: 'menuPhoto2', label: 'Ảnh thực đơn 2', defaultUrl: img_Restaurant8_interior },
      { key: 'gallery1', label: 'Hình ảnh 1', defaultUrl: img_Restaurant8_terrace },
      { key: 'gallery2', label: 'Hình ảnh 2', defaultUrl: img_Restaurant8_campfire },
      { key: 'gallery3', label: 'Hình ảnh 3', defaultUrl: img_Restaurant8_riceWine },
      { key: 'gallery4', label: 'Hình ảnh 4', defaultUrl: img_Restaurant8_hotpot },
    ],
  },
  {
    id: 'restaurant-9',
    name: 'Chay Tịnh Tâm — Cơm Chay Cửa Thiền',
    description: 'Quán cơm chay thanh tịnh bên sân chùa: bố cục đối xứng, 3 không gian khung vòm tam quan, thực đơn chay dạng cuộn thư, mâm chay ngày Rằm và đặt bàn qua Zalo.',
    category: 'restaurant',
    badge: 'MỚI',
    tags: ['nhà hàng', 'quán chay', 'thiền', 'Đà Nẵng', 'thực đơn'],
    imageUrl: img_Restaurant9_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-9/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Restaurant9_heroBg },
      { key: 'gate1', label: 'Tam quan 1', defaultUrl: img_Restaurant9_meditationHall },
      { key: 'gate2', label: 'Tam quan 2', defaultUrl: img_Restaurant9_teaPorch },
      { key: 'gate3', label: 'Tam quan 3', defaultUrl: img_Restaurant9_veganTray },
      { key: 'fullMoon', label: 'Mâm chay ngày Rằm', defaultUrl: img_Restaurant9_mushroomHotpot },
    ],
  },
  {
    id: 'restaurant-10',
    name: 'Hải Sản Bờ Kè — Quán Nhậu Tự Do',
    description: 'Quán nhậu hải sản ven biển: hải sản tươi cân tại hồ, bảng menu niêm yết kèm ảnh menu thật, sân vườn 1.200m², đánh giá thực khách và đặt bàn nhóm qua Zalo.',
    category: 'restaurant',
    badge: 'MỚI',
    tags: ['nhà hàng', 'hải sản', 'quán nhậu', 'Đà Nẵng', 'bảng menu'],
    imageUrl: img_Restaurant10_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-10/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Restaurant10_heroBg },
      { key: 'highlight1', label: 'Nổi bật 1', defaultUrl: img_Restaurant10_liveSeafood },
      { key: 'highlight2', label: 'Nổi bật 2', defaultUrl: img_Restaurant10_grilledSeafood },
      { key: 'highlight3', label: 'Nổi bật 3', defaultUrl: img_Restaurant10_hotpotBeer },
      { key: 'menuPhoto1', label: 'Ảnh menu trang 1', defaultUrl: img_Restaurant10_menuPage1 },
      { key: 'menuPhoto2', label: 'Ảnh menu trang 2', defaultUrl: img_Restaurant10_menuPage2 },
      { key: 'space', label: 'Không gian quán', defaultUrl: img_Restaurant10_space },
      { key: 'gallery1', label: 'Hình ảnh 1', defaultUrl: img_Restaurant10_tanks },
      { key: 'gallery2', label: 'Hình ảnh 2', defaultUrl: img_Restaurant10_grillStation },
      { key: 'gallery3', label: 'Hình ảnh 3', defaultUrl: img_Restaurant10_cheers },
      { key: 'gallery4', label: 'Hình ảnh 4', defaultUrl: img_Restaurant10_frontage },
    ],
  },
  {
    id: 'restaurant-11',
    name: 'Quán Ơ Hay — Sân Vườn Đèn Vàng',
    description: 'Quán nhậu sân vườn giăng đèn dây: hero ghép ảnh, bento góc vườn, thực đơn 3 nhóm, combo tiệc nhóm & sinh nhật, đêm acoustic, happy hour và bản đồ chỉ đường.',
    category: 'restaurant',
    badge: 'MỚI',
    tags: ['nhà hàng', 'sân vườn', 'quán nhậu', 'combo tiệc', 'acoustic'],
    imageUrl: img_Restaurant11_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-11/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh Hero chính', defaultUrl: img_Restaurant11_heroBg },
      { key: 'heroSide', label: 'Ảnh Hero phụ', defaultUrl: img_Restaurant11_heroSide },
      { key: 'garden1', label: 'Góc vườn 1', defaultUrl: img_Restaurant11_entrance },
      { key: 'garden2', label: 'Góc vườn 2', defaultUrl: img_Restaurant11_longTable },
      { key: 'garden3', label: 'Góc vườn 3', defaultUrl: img_Restaurant11_gardenBar },
      { key: 'garden4', label: 'Góc vườn 4', defaultUrl: img_Restaurant11_cozyCorner },
      { key: 'menuPhoto1', label: 'Ảnh món 1', defaultUrl: img_Restaurant11_grill },
      { key: 'menuPhoto2', label: 'Ảnh món 2', defaultUrl: img_Restaurant11_ribs },
      { key: 'menuPhoto3', label: 'Ảnh món 3', defaultUrl: img_Restaurant11_beerTower },
    ],
  },
  {
    id: 'restaurant-12',
    name: 'Quán Nhậu Đèn Dầu — Cổ Kính Thời Xưa',
    description: 'Quán nhậu hoài niệm phố cũ: sân gạch tường vôi, bộ sưu tập đèn dầu, mồi lửa than & rượu chum, thực đơn niêm yết 2 cột và đặt bàn qua Zalo.',
    category: 'restaurant',
    badge: 'MỚI',
    tags: ['nhà hàng', 'quán nhậu', 'hoài niệm', 'rượu chum', 'thực đơn'],
    imageUrl: img_Restaurant12_card,
    component: lazy(() => import('../../Template/restaurant/Restaurant-12/index')),
    imageSlots: [
      { key: 'heroBg', label: 'Ảnh nền Hero', defaultUrl: img_Restaurant12_heroBg },
      { key: 'space1', label: 'Không gian 1', defaultUrl: img_Restaurant12_courtyard },
      { key: 'space2', label: 'Không gian 2', defaultUrl: img_Restaurant12_lampCabinet },
      { key: 'snack1', label: 'Mồi nhậu 1', defaultUrl: img_Restaurant12_charcoalPlatter },
      { key: 'snack2', label: 'Mồi nhậu 2', defaultUrl: img_Restaurant12_riceWineJar },
    ],
  },
];
