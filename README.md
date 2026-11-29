# MyVideo MVP

Thư viện video cá nhân dùng React + TypeScript + Vite. Video được phát bằng YouTube embedded player chính thức; ứng dụng không tải xuống, proxy, sửa đổi hay lưu trữ video.

## Chạy trên máy Windows

1. Cài Node.js LTS: https://nodejs.org/
2. Giải nén thư mục này.
3. Mở PowerShell tại thư mục `myvideo-mvp`.
4. Chạy:

```powershell
npm install
npm run dev
```

5. Mở URL local được Vite in ra (thường là http://localhost:5173).

## Build kiểm tra

```powershell
npm run build
npm run preview
```

## Cách sử dụng

- Chọn **Thêm video**.
- Dán URL YouTube (watch, youtu.be, shorts hoặc embed).
- Nhập tiêu đề video, chọn danh mục, thêm ghi chú tùy chọn.
- Video và danh sách yêu thích được lưu trong localStorage của trình duyệt hiện tại.
- Dữ liệu chưa đồng bộ giữa các trình duyệt hoặc thiết bị. Xóa dữ liệu trình duyệt có thể làm mất thư viện.

## Đưa lên mạng miễn phí

1. Tạo repository GitHub và push toàn bộ source code.
2. Đăng nhập Vercel bằng GitHub.
3. Import repository, framework preset chọn Vite (Vercel thường tự nhận).
4. Build command: `npm run build`; output directory: `dist`.
5. Deploy. Bạn sẽ nhận một URL dạng `*.vercel.app`.

Vercel Hobby phù hợp cho dự án cá nhân, phi thương mại. Kiểm tra điều khoản và giới hạn hiện hành trước khi deploy.

## Lưu ý YouTube

- Đây là thư viện tuyển chọn cá nhân, không phải bản sao YouTube hoặc dịch vụ tổng hợp hàng loạt video.
- Player được nhúng nguyên bản từ `youtube.com/embed/VIDEO_ID`, không che logo, quảng cáo, điều khiển hoặc liên kết của YouTube.
- Không dùng proxy, tải xuống, tách âm thanh, chặn quảng cáo hoặc tự động phát.
- Giữ `Referrer-Policy: strict-origin-when-cross-origin` để trình duyệt gửi HTTP Referer cho embedded player.
- Thumbnail dùng ảnh YouTube gốc, không chỉnh sửa.
- Giao diện có ghi rõ YouTube là nguồn video và có liên kết mở video trên YouTube.
- Nếu sau này thêm YouTube Data API, hãy đọc lại Developer Policies, Branding Guidelines, API Terms, yêu cầu API Client identity và chính sách lưu/xóa dữ liệu. Không tự ý thu thập/scrape dữ liệu từ YouTube.
- Việc tuân thủ không thể được bảo đảm tuyệt đối chỉ bằng template; cần kiểm tra lại chính sách hiện hành và cách bạn triển khai.

Tài liệu:
- https://developers.google.com/youtube/terms/developer-policies
- https://developers.google.com/youtube/terms/developer-policies-guide
- https://developers.google.com/youtube/player_parameters
- https://developers.google.com/youtube/terms/branding-guidelines
- https://vercel.com/docs/plans/hobby
