# Purple Ascension · Kiểm thử ngày 22/12/2026

## Kết quả cục bộ

| Hạng mục | Kết quả |
| --- | --- |
| Cài sạch | `npm ci` thành công trên Windows, Node 26.15.0, npm 11.21.3. Đã chạy lại 7 kiểm thử và validate đủ 24 SVG trên Node 24 như workflow cho bản đầu. |
| Build | `npm run build` thành công khi thiếu token, dùng snapshot công khai. |
| Unit test | 7/7 qua. Có kiểm tra phân trang giả lập, loại fork, làm tròn, streak, ngày trống, lỗi dữ liệu, nhãn mẫu và tài nguyên ngoài. |
| XML | 34/34 SVG hợp lệ. Kiểm tra viewBox, title, WOFF2, tham chiếu nội bộ, kích thước, nội dung render lặp lại và liên kết README. |
| Kích thước | Sau lần đồng bộ GraphQL đầu tiên, Dark 381.185 byte, Light 381.234 byte. Hero tối đa 97.485 byte, thẻ thường lớn nhất 49.274 byte. |
| Trình duyệt | Playwright Chromium nạp font thành công, không có chữ vượt viewBox trên cả hai theme. `prefers-reduced-motion: reduce` cho 0 animation. |
| README | Kiểm tra trực tiếp markup `<picture>` với hai chế độ màu. Mỗi chế độ có 17 SVG. Hai URL dự án và GitHub trả HTTP 200. Các đường dẫn mạng xã hội dựa trên website cá nhân. |
| Workflow | Phân tích được YAML, đủ ba trigger và tám bước. Cả hai truy vấn qua kiểm tra schema `@octokit/graphql-schema`. Lỗi rate limit mô phỏng giữ nguyên snapshot và không in giá trị token thử. |
| Portrait | Đã xem ảnh pixel từ chân dung gốc và logo SN ở hai theme. |

## Đánh giá hình ảnh

Đã xem ảnh desktop tối và sáng, mobile 390 px, hero, biểu đồ, cặp dự án và so sánh hai theme. Ảnh toàn trang chụp ở trạng thái giảm chuyển động. Các ảnh `header-*` và `streak-*` chụp ở 600, 2.550, 5.700 và 10.800 ms để đối chiếu các pha chuyển động.

- Đã sửa hai phụ đề bị đặt theo chiều rộng 1280 thay vì 630. Đã tăng cỡ chữ, chuyển hạt sáng ra khỏi phần mô tả và giữ đường viền chuỗi dài nhất khi tắt animation.
- Lưới ban đầu có một màu. Sau lần chạy GraphQL đầu tiên, JavaScript chiếm 98 ô và HTML chiếm 2 ô. Đã kiểm tra trường hợp nhiều ngôn ngữ và nhóm Other bằng dữ liệu mẫu.
- Trên mobile không có thanh cuộn ngang. Nội dung phụ của các thẻ rộng 49% vẫn nhỏ ở viewport 390 px. Ảnh mật độ 3× giúp kiểm tra độ sắc nét.
- Ảnh được tạo cục bộ trong `screenshots/`. Dùng `npm run screenshots` để tạo lại bộ ảnh chính.

## Xác minh sau khi xuất bản

[Lần chạy GitHub Actions đầu tiên](https://github.com/SenniNguyen/SenniNguyen/actions/runs/51066105665) thành công trong 20 giây. Workflow dùng GraphQL để tạo [snapshot đầu tiên có xác thực](https://github.com/SenniNguyen/SenniNguyen/commit/345d2f27a729761ca1ac315b58adbddfdacc8f7c). Đã đồng bộ snapshot về máy, kiểm tra lại 34 SVG và chụp [profile công khai](https://github.com/SenniNguyen) bằng Chromium. Cả 17 ảnh README đều tải và giải mã được khi chưa đăng nhập. Dữ liệu hiển thị có thể thay đổi ở các lần làm mới tiếp theo.
