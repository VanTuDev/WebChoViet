/**
 * Chữ giao diện của form "Yêu cầu đặt phòng" dùng chung cho template lưu trú — 4 ngôn ngữ nội dung
 * site (vi/en/zh/ko). Đây là chữ của chính form (nhãn, lỗi, thông báo), không phải nội dung chủ site nhập.
 */
export interface BookingLabels {
  eyebrow: string;
  title: string;
  subtitle: string;
  perks: string[];
  name: string;
  namePlaceholder: string;
  phone: string;
  phonePlaceholder: string;
  facebook: string;
  facebookPlaceholder: string;
  optional: string;
  room: string;
  roomAny: string;
  checkIn: string;
  checkOut: string;
  nights: (n: number) => string;
  note: string;
  notePlaceholder: string;
  submit: string;
  sending: string;
  privacy: string;
  orCall: string;
  errName: string;
  errPhone: string;
  errCheckIn: string;
  errCheckOut: string;
  errPast: string;
  errGeneric: string;
  successTitle: string;
  successBody: (phone: string) => string;
  previewNote: string;
  another: string;
  bookThis: string;
  locale: string;
}

const LABELS: Record<'vi' | 'en' | 'zh' | 'ko', BookingLabels> = {
  vi: {
    eyebrow: 'Đặt phòng trực tiếp',
    title: 'Gửi yêu cầu đặt phòng',
    subtitle: 'Để lại thông tin, chủ nhà sẽ gọi lại tư vấn phòng trống và giá tốt nhất cho bạn.',
    perks: ['Chưa cần thanh toán trước', 'Chủ nhà liên hệ xác nhận trực tiếp', 'Thông tin chỉ gửi tới chủ nhà'],
    name: 'Họ và tên',
    namePlaceholder: 'Nguyễn Văn An',
    phone: 'Số điện thoại',
    phonePlaceholder: '0905 123 456',
    facebook: 'Link Facebook',
    facebookPlaceholder: 'facebook.com/ten-cua-ban',
    optional: 'không bắt buộc',
    room: 'Phòng muốn đặt',
    roomAny: 'Chưa chọn — nhờ chủ nhà tư vấn',
    checkIn: 'Ngày nhận phòng',
    checkOut: 'Ngày trả phòng',
    nights: n => `${n} đêm`,
    note: 'Ghi chú',
    notePlaceholder: 'Số khách, giờ đến dự kiến, yêu cầu thêm...',
    submit: 'Gửi yêu cầu tư vấn',
    sending: 'Đang gửi...',
    privacy: 'Thông tin của bạn chỉ gửi tới chủ nhà để liên hệ đặt phòng.',
    orCall: 'Hoặc gọi ngay',
    errName: 'Vui lòng nhập họ và tên.',
    errPhone: 'Số điện thoại chưa đúng.',
    errCheckIn: 'Chọn ngày nhận phòng.',
    errCheckOut: 'Ngày trả phòng phải sau ngày nhận phòng.',
    errPast: 'Ngày nhận phòng đã qua.',
    errGeneric: 'Chưa gửi được yêu cầu. Vui lòng thử lại hoặc gọi trực tiếp cho chủ nhà.',
    successTitle: 'Đã gửi yêu cầu!',
    successBody: phone => `Chủ nhà sẽ liên hệ với bạn qua số ${phone} trong thời gian sớm nhất.`,
    previewNote: 'Bản xem trước: yêu cầu chưa được gửi thật. Khi website xuất bản, yêu cầu của khách sẽ về mục Mini ERP và email của bạn.',
    another: 'Gửi yêu cầu khác',
    bookThis: 'Đặt phòng này',
    locale: 'vi-VN',
  },
  en: {
    eyebrow: 'Book direct',
    title: 'Request a booking',
    subtitle: 'Leave your details and the host will call you back with availability and the best rate.',
    perks: ['No prepayment needed', 'The host confirms with you directly', 'Your details go only to the host'],
    name: 'Full name',
    namePlaceholder: 'Your name',
    phone: 'Phone number',
    phonePlaceholder: '+84 905 123 456',
    facebook: 'Facebook link',
    facebookPlaceholder: 'facebook.com/your-profile',
    optional: 'optional',
    room: 'Room',
    roomAny: 'Not sure yet — please advise',
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    nights: n => `${n} ${n === 1 ? 'night' : 'nights'}`,
    note: 'Notes',
    notePlaceholder: 'Number of guests, arrival time, special requests...',
    submit: 'Send booking request',
    sending: 'Sending...',
    privacy: 'Your details are shared only with the host to arrange your stay.',
    orCall: 'Or call now',
    errName: 'Please enter your name.',
    errPhone: 'Please enter a valid phone number.',
    errCheckIn: 'Choose a check-in date.',
    errCheckOut: 'Check-out must be after check-in.',
    errPast: 'Check-in date is in the past.',
    errGeneric: 'Could not send your request. Please try again or call the host directly.',
    successTitle: 'Request sent!',
    successBody: phone => `The host will contact you at ${phone} as soon as possible.`,
    previewNote: 'Preview only: this request was not sent. Once the website is published, guest requests go to your Mini ERP and email.',
    another: 'Send another request',
    bookThis: 'Book this room',
    locale: 'en-US',
  },
  zh: {
    eyebrow: '直接预订',
    title: '提交预订请求',
    subtitle: '留下您的信息，房东将回电为您介绍空房和最优价格。',
    perks: ['无需预付款', '房东直接与您确认', '信息仅发送给房东'],
    name: '姓名',
    namePlaceholder: '您的姓名',
    phone: '电话号码',
    phonePlaceholder: '+84 905 123 456',
    facebook: 'Facebook 链接',
    facebookPlaceholder: 'facebook.com/您的主页',
    optional: '选填',
    room: '预订房型',
    roomAny: '尚未决定 — 请房东推荐',
    checkIn: '入住日期',
    checkOut: '退房日期',
    nights: n => `${n} 晚`,
    note: '备注',
    notePlaceholder: '入住人数、预计到达时间、其他需求……',
    submit: '提交咨询',
    sending: '正在发送……',
    privacy: '您的信息仅发送给房东用于安排入住。',
    orCall: '或直接致电',
    errName: '请输入您的姓名。',
    errPhone: '电话号码不正确。',
    errCheckIn: '请选择入住日期。',
    errCheckOut: '退房日期必须晚于入住日期。',
    errPast: '入住日期已过。',
    errGeneric: '请求发送失败，请重试或直接致电房东。',
    successTitle: '请求已发送！',
    successBody: phone => `房东将尽快通过 ${phone} 与您联系。`,
    previewNote: '预览模式：请求未真正发送。网站发布后，客人的请求将进入您的 Mini ERP 和邮箱。',
    another: '再提交一个请求',
    bookThis: '预订此房型',
    locale: 'zh-CN',
  },
  ko: {
    eyebrow: '직접 예약',
    title: '예약 문의하기',
    subtitle: '정보를 남겨 주시면 호스트가 빈 객실과 최적의 요금을 안내해 드립니다.',
    perks: ['선결제 필요 없음', '호스트가 직접 확인 연락', '정보는 호스트에게만 전달'],
    name: '이름',
    namePlaceholder: '성함',
    phone: '전화번호',
    phonePlaceholder: '+84 905 123 456',
    facebook: '페이스북 링크',
    facebookPlaceholder: 'facebook.com/내-프로필',
    optional: '선택',
    room: '객실',
    roomAny: '아직 미정 — 추천해 주세요',
    checkIn: '체크인',
    checkOut: '체크아웃',
    nights: n => `${n}박`,
    note: '메모',
    notePlaceholder: '인원, 도착 예정 시간, 기타 요청...',
    submit: '예약 문의 보내기',
    sending: '보내는 중...',
    privacy: '입력하신 정보는 숙소 예약을 위해 호스트에게만 전달됩니다.',
    orCall: '또는 바로 전화',
    errName: '이름을 입력해 주세요.',
    errPhone: '전화번호가 올바르지 않습니다.',
    errCheckIn: '체크인 날짜를 선택해 주세요.',
    errCheckOut: '체크아웃은 체크인 이후여야 합니다.',
    errPast: '체크인 날짜가 지났습니다.',
    errGeneric: '문의를 보내지 못했습니다. 다시 시도하시거나 호스트에게 직접 전화해 주세요.',
    successTitle: '문의가 접수되었습니다!',
    successBody: phone => `호스트가 ${phone}(으)로 최대한 빨리 연락드립니다.`,
    previewNote: '미리보기: 문의가 실제로 전송되지 않았습니다. 웹사이트 게시 후 고객 문의는 Mini ERP와 이메일로 전달됩니다.',
    another: '다른 문의 보내기',
    bookThis: '이 객실 예약',
    locale: 'ko-KR',
  },
};

export function getBookingLabels(lang?: string): BookingLabels {
  return LABELS[(lang ?? 'vi') as keyof typeof LABELS] ?? LABELS.vi;
}
