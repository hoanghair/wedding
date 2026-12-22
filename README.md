# Thiệp cưới online: 1 trang, hiệu ứng cuộn 3D

HTML/CSS/JS thuần, không cần cài đặt hay build.

## Chạy thử
- Mở thẳng `index.html` bằng trình duyệt, **hoặc**
- Trong VS Code: cài extension **Live Server**, chuột phải `index.html` rồi chọn *Open with Live Server*.

## Sửa nội dung
Mọi nội dung đều nằm trong [config.js](config.js):

| Mục | Ý nghĩa |
|---|---|
| `groom`, `bride` | Tên gọi (`name`), họ tên đầy đủ (`fullName`), vai vế (`role`: Trưởng nam, Thứ nữ…), vài dòng giới thiệu, ảnh |
| `families` | Tên cha mẹ và địa chỉ hai nhà, in ở đầu thiệp mời |
| `date`, `lunar`, `inviteLine` | Giờ chính (dùng cho đếm ngược, lịch, thiệp), ngày âm lịch, câu dẫn trước giờ tiệc |
| `city` | In trên dấu bưu điện của phong bì |
| `guestDefault` | Tên trên phong bì khi link không có `?to=` |
| `doubleHappiness` | `true`: chữ Hỷ 囍 trên thiệp mời và phong bì mừng cưới; `false`: thiệp mời in chữ cái đầu tên, phong bì để trơn |
| `hero`, `stamp` | Ảnh bìa; ảnh trên con tem (để trống thì dùng ảnh bìa) |
| `story` | Các mốc chuyện tình |
| `gallery` | Ảnh album, mỗi dòng một ảnh, thêm/bớt tuỳ ý. Muốn có dòng viết tay dưới ảnh thì viết `{ src: "...", caption: "..." }` |
| `events` | Các lễ: giờ, địa điểm, link bản đồ |
| `gifts` | Phong bì mừng cưới: ngân hàng, số tài khoản, QR. Để `[]` thì ẩn cả phần này |
| `music` | File nhạc nền. Không có file thì nút nhạc tự ẩn |
| `rsvpDeadline`, `rsvpEndpoint` | Hạn hồi âm; link nhận hồi âm (xem bên dưới) |
| `footerImage`, `thanks`, `signature` | Ảnh, lời cảm ơn và chữ ký viết tay cuối trang |

## Thay ảnh: 2 cách
1. **Thay file (dùng khi đưa lên mạng):** chép ảnh vào `images/` đúng tên (xem [images/README.txt](images/README.txt)) hoặc sửa đường dẫn trong `config.js`. Thiếu ảnh nào thì trang hiện ảnh mẫu cho ảnh đó.
2. **Thay ngay trên trang (để xem thử):** mở `index.html?edit`, nhấn vào ảnh bất kỳ rồi chọn ảnh. Ảnh chỉ lưu trong trình duyệt của bạn (IndexedDB), **khách không thấy**. Khi đã ưng thì chép file vào `images/` như cách 1.

## Đổi font
Trang dùng 4 font, đều hiển thị đủ dấu tiếng Việt:

| Biến trong `css/style.css` | Font | Dùng cho |
|---|---|---|
| `--display` | Cormorant Garamond | Tiêu đề, tên cô dâu chú rể |
| `--text` | EB Garamond | Chữ thường |
| `--hand` | Ms Madi | Chữ viết tay: tên khách, chú thích ảnh, chữ điền vào thiệp hồi âm |
| `--han` | Noto Serif TC | Chỉ tải riêng chữ 囍 |

Muốn đổi: sửa dòng `<link>` Google Fonts trong `index.html` và biến tương ứng trong `css/style.css`. Đầu file `style.css` có sẵn danh sách font thay thế đã thử. Khi tự chọn font khác trên Google Fonts, nhớ lọc **Language → Vietnamese**: nhiều font đẹp (ví dụ Bodoni Moda, Caveat) không có dấu tiếng Việt.

## Các phần trên trang
| Phần | Hiệu ứng |
|---|---|
| Phong bì | Mặt trước ghi tên khách, có tem và dấu bưu điện. Chạm vào thì phong bì lật 3D, mở nắp, thiệp trượt ra, nhạc bật |
| Ảnh bìa | Lệch nhẹ theo chuột (máy tính) hoặc khi nghiêng điện thoại Android; khi cuộn, ảnh ngả ra sau 3D |
| Thiệp mời | Tấm thiệp giấy nâng lên từ nền đỏ; vòng lá vẽ tay quanh chữ Hỷ tự vẽ theo cuộn |
| Cô dâu & chú rể | Hai khung ảnh xoay vào từ hai bên |
| Chuyện của chúng mình | Ảnh lật lên theo cuộn |
| Những khoảnh khắc | Ảnh in bay vào, chồng lên nhau theo cuộn; chạm để phóng to |
| Ngày cưới | Lịch giấy có vòng mực đỏ khoanh ngày cưới, đếm ngược, nút lưu Google Calendar |
| Lễ cưới | Giờ, địa điểm, nút chỉ đường và lưu lịch |
| Mừng cưới | Phong bì đỏ mở ra, rút thiệp có QR và số tài khoản, nút sao chép |
| Hồi âm | Thiệp hồi âm, chữ khách điền hiện như viết tay bằng mực xanh |
| Cuối trang | Lời cảm ơn, chữ ký tự viết ra |

Máy nào bật chế độ giảm chuyển động (Reduce motion): chạm phong bì là vào thẳng thiệp, cả trang không có hiệu ứng 3D.

## Mời đích danh từng khách
Thêm `?to=` vào link: `https://ten-mien-cua-ban/?to=Anh%20Tuấn%20và%20gia%20đình`
→ phong bì ghi “Kính gửi **Anh Tuấn và gia đình**”, trong thiệp ghi “Trân trọng kính mời **Anh Tuấn và gia đình**” (tối đa 60 ký tự). Ô “Tên của bạn” trong form hồi âm cũng được điền sẵn tên này.

**Tạo link hàng loạt:** mở `links.html` (ví dụ `https://ten-mien-cua-ban/links.html`):
1. Dán danh sách khách, mỗi dòng một tên, rồi bấm **Tạo link**. Có thể thêm khách nhiều lần; tên trùng được bỏ qua.
2. Chọn copy **lời mời kèm link** (sửa được câu chữ, `{ten}` và `{link}` tự thay) hoặc **chỉ link**.
3. Bấm **Copy** ở từng khách để dán vào Zalo hoặc Messenger. Khách được đánh dấu *đã copy* kèm giờ; tick hoặc bỏ tick bằng tay nếu cần. Lọc *Chưa gửi* để xem còn ai.

Danh sách lưu trong trình duyệt đang dùng (localStorage), không gửi lên đâu cả: đổi máy hoặc trình duyệt sẽ không thấy, xoá dữ liệu duyệt web sẽ mất. Trang này không có mật khẩu, nhưng cũng không chứa gì của khách vì danh sách chỉ nằm trên máy bạn.

Các tham số khác: `?skip` (bỏ qua phong bì), `?edit` (chế độ thay ảnh).

## Nhận hồi âm vào Google Sheet (tuỳ chọn)
1. Tạo một Google Sheet mới (gõ `sheets.new` vào thanh địa chỉ), đặt tên, ví dụ *Hồi âm đám cưới*.
2. Vào **Tiện ích mở rộng → Apps Script** (*Extensions → Apps Script*). Xoá hết code mẫu, dán đoạn dưới đây rồi bấm **Lưu** (Ctrl+S):
   ```js
   // Nhận hồi âm từ thiệp cưới, ghi vào trang tính đầu tiên của file Google Sheet này.
   const HEADERS = ["Thời gian", "Tên", "Tham dự", "Số người", "Điện thoại", "Lời nhắn"];

   function doPost(e) {
     const p = (e && e.parameter) || {};
     if (!p.name) return ContentService.createTextOutput("thiếu tên"); // bỏ qua yêu cầu trống
     const lock = LockService.getScriptLock();
     lock.waitLock(10000); // nhiều khách gửi cùng lúc thì ghi lần lượt
     try {
       const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
       if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
       const going = p.attend !== "no";
       sheet.appendRow([
         new Date(),
         text(p.name),
         going ? "Sẽ đến" : "Không đến được",
         going ? Number(p.guests) || 1 : 0,
         text(p.phone),
         text(p.message),
       ]);
     } finally {
       lock.releaseLock();
     }
     return ContentService.createTextOutput("ok");
   }

   // Mở link /exec bằng trình duyệt để kiểm tra đã triển khai đúng chưa
   function doGet() {
     return ContentService.createTextOutput("Đã kết nối. Thiệp có thể gửi hồi âm về đây.");
   }

   // Dấu ' ở đầu: giữ số 0 đầu số điện thoại, và không để chữ khách gõ bị chạy như công thức
   function text(v) {
     const s = String(v || "").slice(0, 1000);
     return s ? "'" + s : "";
   }
   ```
3. Bấm nút xanh **Triển khai → Bản triển khai mới** (*Deploy → New deployment*). Bấm biểu tượng bánh răng cạnh *Chọn loại*, chọn **Ứng dụng web** (*Web app*), rồi đặt:
   - *Thực thi với tư cách* (*Execute as*): **Tôi** (*Me*)
   - *Người có quyền truy cập* (*Who has access*): **Bất kỳ ai** (*Anyone*). Đừng chọn "Bất kỳ ai có tài khoản Google", vì khách chưa đăng nhập Google sẽ không gửi được.

   Bấm **Triển khai**, rồi **Cấp quyền truy cập** và chọn tài khoản của bạn. Google sẽ báo *"Google chưa xác minh ứng dụng này"*, vì đây là script do chính bạn tạo, chưa qua Google duyệt. Bấm **Nâng cao → Truy cập … (không an toàn) → Cho phép**.
4. Sao chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/…/exec`). Mở thử link này trong trình duyệt: thấy dòng *"Đã kết nối…"* là đúng.
5. Dán link vào `rsvpEndpoint` trong `config.js`:
   ```js
   rsvpEndpoint: "https://script.google.com/macros/s/…/exec",
   ```
6. Mở thiệp, gửi thử một hồi âm. Vài giây sau, trong Sheet sẽ có dòng tiêu đề và dòng hồi âm đầu tiên.

Lưu ý:
- Thiệp không đọc được phản hồi của Google, nên khách luôn thấy lời cảm ơn, kể cả khi link sai. Vì vậy hãy làm bước 6 trước khi gửi thiệp cho khách.
- Sửa code Apps Script sau này thì phải vào **Triển khai → Quản lý các bản triển khai** (*Manage deployments*), bấm biểu tượng bút chì, mục *Phiên bản* chọn **Phiên bản mới**, rồi **Triển khai**. Link giữ nguyên; bỏ qua bước này thì link vẫn chạy code cũ.
- Tổng số khách sẽ đến: gõ `=SUM(D:D)` vào một ô trống. Người báo không đến được tính 0 người.
- Giờ ở cột *Thời gian* bị lệch thì vào **Tệp → Cài đặt → Múi giờ** (*File → Settings → Time zone*) và chọn GMT+07:00.
- Để trống `rsvpEndpoint` thì hồi âm chỉ lưu trong trình duyệt của khách, bạn không nhận được.

## Đưa lên mạng (miễn phí)
- **Netlify Drop:** kéo thả cả thư mục vào https://app.netlify.com/drop
- **GitHub Pages / Vercel / Cloudflare Pages:** đẩy thư mục lên là chạy.
