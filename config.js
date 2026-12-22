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
    name: "Minh Quân",              // tên gọi, hiện lớn ở ảnh bìa
    fullName: "Nguyễn Minh Quân",   // họ tên đầy đủ, in trong thiệp
    role: "Trưởng nam",
    bio: "Kỹ sư phần mềm, mê cà phê sáng và những chuyến đi xa.",
    image: "images/groom.jpg",
  },
  bride: {
    name: "Thu Thảo",
    fullName: "Lê Thu Thảo",
    role: "Trưởng nữ",
    bio: "Giáo viên tiếng Anh, yêu hoa, yêu mèo và rất hay cười.",
    image: "images/bride.jpg",
  },

  // Hai gia đình — in ở đầu thiệp mời
  families: {
    groom: { father: "Ông Nguyễn Văn Hùng", mother: "Bà Trần Thị Lan", address: "Quận 1, TP. Hồ Chí Minh" },
    bride: { father: "Ông Lê Văn Minh", mother: "Bà Phạm Thị Hoa", address: "Quận 3, TP. Hồ Chí Minh" },
  },

  // Giờ chính (đếm ngược, lịch, dòng giờ trong thiệp). Định dạng: YYYY-MM-DDTHH:mm:ss
  date: "2027-03-20T11:00:00",
  lunar: "Tức ngày 13 tháng 02 năm Đinh Mùi",   // nhớ kiểm tra lại ngày âm
  inviteLine: "Tiệc cưới được tổ chức vào lúc",
  city: "TP. Hồ Chí Minh",                      // in trên dấu bưu điện & cuối trang

  guestDefault: "Quý khách",    // tên trên phong bì khi link không có ?to=
  doubleHappiness: true,        // true: chữ Hỷ 囍 trên thiệp; false: chữ cái đầu tên

  hero: "images/hero.jpg",      // ảnh bìa, nên là ảnh ngang
  stamp: "",                    // ảnh trên con tem phong bì; để trống = dùng ảnh bìa

  story: [
    { date: "Tháng 09, 2021", title: "Lần đầu gặp gỡ", text: "Một chiều mưa ở quán cà phê nhỏ, hai người lạ ngồi chung bàn vì hết chỗ.", image: "images/story-1.jpg" },
    { date: "Tháng 02, 2022", title: "Buổi hẹn đầu tiên", text: "Bộ phim chẳng ai nhớ nội dung, chỉ nhớ đã nói chuyện tới tận khuya.", image: "images/story-2.jpg" },
    { date: "Tháng 12, 2025", title: "Lời cầu hôn", text: "Đà Lạt se lạnh, anh hỏi và em gật đầu.", image: "images/story-3.jpg" },
  ],

  // Album: ảnh in rơi xuống chồng lên nhau khi cuộn. caption = dòng viết tay dưới ảnh
  gallery: [
    { src: "images/gallery-1.jpg", caption: "Sài Gòn, 2021" },
    { src: "images/gallery-2.jpg", caption: "Hội An" },
    { src: "images/gallery-3.jpg", caption: "Mùa thu Hà Nội" },
    { src: "images/gallery-4.jpg", caption: "Đà Lạt, 12.2025" },
    { src: "images/gallery-5.jpg", caption: "Biển Phú Quốc" },
    { src: "images/gallery-6.jpg", caption: "Nhà mình" },
    { src: "images/gallery-7.jpg", caption: "Ngày chụp ảnh cưới" },
    { src: "images/gallery-8.jpg", caption: "Hẹn gặp bạn nhé!" },
  ],

  events: [
    {
      title: "Lễ Vu Quy",
      side: "Nhà gái",
      date: "2027-03-20",
      time: "08:00",
      place: "Tư gia nhà gái",
      address: "123 Đường Hoa Sữa, Phường 5, Quận 3, TP. Hồ Chí Minh",
      map: "https://maps.google.com/?q=Quận+3+Hồ+Chí+Minh",
    },
    {
      title: "Tiệc Cưới",
      side: "Hai họ",
      date: "2027-03-20",
      time: "11:00",
      place: "Trung tâm Tiệc cưới White Palace",
      address: "194 Hoàng Văn Thụ, Phường 9, Phú Nhuận, TP. Hồ Chí Minh",
      map: "https://maps.google.com/?q=White+Palace+Hoàng+Văn+Thụ",
    },
  ],

  // Phong bì mừng cưới (để [] nếu không muốn hiển thị)
  gifts: [
    { side: "Mừng cưới chú rể", bank: "Vietcombank", account: "0123456789", holder: "NGUYEN MINH QUAN", qr: "images/qr-groom.png" },
    { side: "Mừng cưới cô dâu", bank: "Techcombank", account: "9876543210", holder: "LE THU THAO", qr: "images/qr-bride.png" },
  ],

  music: "audio/music.mp3",     // để "" nếu không dùng nhạc

  rsvpDeadline: "01.03.2027",
  // Link Google Apps Script để nhận hồi âm vào Google Sheet (xem README). Để "" thì chỉ hiện lời cảm ơn.
  rsvpEndpoint: "https://script.google.com/macros/s/AKfycbxfyEnqTIJkHuh9ZB7-NkvopiR2cTuBnuBPKqevitTLxu1bbdWTBXI_FNf5Xk1w1y0jFA/exec",

  footerImage: "images/footer.jpg",
  thanks: "Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi.",
  signature: "Quân & Thảo",     // chữ ký viết tay cuối trang
};
