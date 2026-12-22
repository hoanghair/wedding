/* =========================================================
   CẤU HÌNH THIỆP CƯỚI — chỉ cần sửa file này
   - Nội dung dưới đây là ví dụ, hãy thay bằng thông tin của bạn.
   - Ảnh: đặt file vào thư mục images/ đúng tên bên dưới (hoặc đổi
     đường dẫn). Thiếu ảnh nào, trang tự hiện ảnh mẫu cho ảnh đó.
   - Thay ảnh ngay trên trang để xem thử: mở index.html?edit
   - Ghi tên khách lên phong bì: index.html?to=Anh%20Tuấn
   ========================================================= */
window.WEDDING = {
  groom: {
    name: "Hoàng Hải",              // tên gọi, hiện lớn ở ảnh bìa
    fullName: "",                   // họ tên đầy đủ in trong thiệp; để trống = dùng tên gọi
    role: "Trưởng nam",
    bio: "Kỹ sư phần mềm, mê cà phê sáng và những chuyến đi xa.",
    image: "images/groom.jpg",
  },
  bride: {
    name: "Thanh Tâm",
    fullName: "",
    role: "Trưởng nữ",
    bio: "Cô nhân viên chăm chỉ, yêu hoa, yêu mèo và rất hay cười.",
    image: "images/bride.jpg",
  },

  // Hai gia đình — in ở đầu thiệp mời
  families: {
    groom: { father: "Ông Nguyễn Đình Đạt", mother: "Bà Nguyễn Thị Hảo", address: "Thôn Minh Thành, xã Đông Thái Ninh, tỉnh Hưng Yên" },
    bride: { father: "Ông Uông Sỹ Thuỷ", mother: "Bà Lê Thị Miến", address: "Thôn Vũ Thành Đoài, xã Thái Ninh, tỉnh Hưng Yên" },
  },

  // Giờ chính (đếm ngược, lịch, dòng giờ trong thiệp). Định dạng: YYYY-MM-DDTHH:mm:ss
  date: "2027-03-20T11:00:00",
  lunar: "Tức ngày 13 tháng 02 năm Đinh Mùi",   // nhớ kiểm tra lại ngày âm
  inviteLine: "Lễ thành hôn được tổ chức vào lúc",
  city: "Hưng Yên",                             // in trên dấu bưu điện & cuối trang

  guestDefault: "Quý khách",    // tên trên phong bì khi link không có ?to=
  doubleHappiness: true,        // true: chữ Hỷ 囍 trên thiệp; false: chữ cái đầu tên

  hero: "images/hero.jpg",      // ảnh bìa, nên là ảnh ngang
  stamp: "",                    // ảnh trên con tem phong bì; để trống = dùng ảnh bìa

  story: [
    { date: "Tháng 12, 2025", title: "Lần đầu gặp gỡ", text: "Bạn bè rủ đi giao lưu cầu lông, và buổi hôm ấy lại do em tổ chức. Từ đó là những lần anh đón đưa em đi chơi cầu.", image: "images/story-1.jpg" },
    { date: "Tháng 04, 2026", title: "Buổi hẹn đầu tiên", text: "Sau một thời gian đi cầu cùng nhau, buổi hẹn hò chính thức đầu tiên là bữa trưa ở một nhà hàng Nhật bên Hồ Tây, nhìn ra mặt hồ rất đẹp.", image: "images/story-2.jpg" },
    { date: "Tháng .., 2026", title: "Lời cầu hôn", text: "...", image: "images/story-3.jpg" },
  ],

  // Album: ảnh in rơi xuống chồng lên nhau khi cuộn. Mỗi dòng một ảnh, thêm bớt tuỳ ý.
  // Muốn có dòng viết tay dưới ảnh nào thì viết: { src: "images/gallery-1.jpg", caption: "Hà Nội, 2026" },
  gallery: [
    "images/gallery-1.jpg",
    "images/gallery-2.jpg",
    "images/gallery-3.jpg",
    "images/gallery-4.jpg",
    "images/gallery-5.jpg",
    "images/gallery-6.jpg",
    "images/gallery-7.jpg",
    "images/gallery-8.jpg",
  ],

  // Lễ có chữ "Tiệc" hoặc "Thành Hôn" là lễ chính: địa điểm của lễ này in trong thiệp
  events: [
    {
      title: "Lễ Vu Quy",
      side: "Nhà gái",
      date: "2027-03-20",
      time: "08:00",
      place: "Tư gia nhà gái",
      address: "Thôn Vũ Thành Đoài, xã Thái Ninh, tỉnh Hưng Yên",
      map: "https://www.google.com/maps/search/?api=1&query=20.488288,106.532839",
      phone: "08 1718 2003",
    },
    {
      title: "Lễ Thành Hôn",
      side: "Nhà trai",
      date: "2027-03-20",
      time: "11:00",
      place: "Tư gia nhà trai",
      address: "Thôn Minh Thành, xã Đông Thái Ninh, tỉnh Hưng Yên",
      map: "https://www.google.com/maps/search/?api=1&query=20.504678,106.527019",
      phone: "0345 333 566",
    },
  ],

  // Phong bì mừng cưới (để [] nếu không muốn hiển thị)
  gifts: [
    { side: "Mừng cưới chú rể", bank: "MB Bank", account: "9500101579005", holder: "Hoàng Hải", qr: "images/qr-groom.png" },
    { side: "Mừng cưới cô dâu", bank: "MB Bank", account: "012320022003", holder: "Thanh Tâm", qr: "images/qr-bride.png" },
  ],

  music: "audio/music.mp3",     // để "" nếu không dùng nhạc

  rsvpDeadline: "01.03.2027",
  // Link Google Apps Script để nhận hồi âm vào Google Sheet (xem README). Để "" thì chỉ hiện lời cảm ơn.
  rsvpEndpoint: "https://script.google.com/macros/s/AKfycbxfyEnqTIJkHuh9ZB7-NkvopiR2cTuBnuBPKqevitTLxu1bbdWTBXI_FNf5Xk1w1y0jFA/exec",

  footerImage: "images/footer.jpg",
  thanks: "Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi.",
  signature: "Hải & Tâm",       // chữ ký viết tay cuối trang
};
