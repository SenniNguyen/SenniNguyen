# Purple Ascension — Beyond the Limits

Chỉnh [profile/config.json](profile/config.json) rồi chạy lệnh dưới đây từ thư mục gốc. `README.md` và `profile/cards/` được sinh lại. Các chỉnh sửa thủ công trong file sinh ra có thể mất khi build.

```sh
npm ci
npm run render
npm run validate
npm run preview
```

Dùng Node.js 24 LTS như workflow. Trên Windows, nếu PowerShell chặn `npm.ps1`, dùng `npm.cmd`. Mở [localhost:4173](http://localhost:4173/). Dùng Ctrl+C trong terminal chạy server để dừng. Có thể đặt biến môi trường `PORT` nếu cần đổi cổng.

Preview nạp các dòng `<picture>` của README vào khung nội dung desktop rộng tối đa 864 px. Mobile mô phỏng viewport 390 px. Chọn Dark, Light hoặc Side by side. Reduced motion tắt animation khi phục vụ SVG và giữ file gốc nguyên vẹn. Nếu hệ điều hành yêu cầu giảm chuyển động, SVG tự tôn trọng tùy chọn đó. Sau khi render, tải lại trang.

## Thay nội dung

| Trường | Cách dùng |
| --- | --- |
| `username` | Tên đăng nhập chính xác trên GitHub. Nếu đổi tài khoản, cập nhật cả `links`, `story`, `projects` và lấy dữ liệu mới. |
| `identity` | Tên pixel dùng chữ A–Z. Chỉnh nghề nghiệp, công nghệ, tagline và dòng giới thiệu tại đây. |
| `order` | Đổi thứ tự hoặc bỏ section. `metrics` chứa cặp thẻ thống kê và ngôn ngữ. |
| `headings`, `labels`, `footer` | Tiêu đề, phụ đề, nhãn và bốn dòng kết. Giữ nội dung ngắn và kiểm tra lại ảnh sau khi sửa. |
| `bio` | Tiêu đề, chữ ký và từng dòng tiểu sử tiếng Anh. |
| `payments` | Hai tên ngân hàng và kênh hỏi thông tin chuyển khoản. `contact` phải khớp tên trong `links`. Bỏ `payments` trong `order` để ẩn. |
| `story` | Từng cặp ngày ISO và nội dung, mới nhất trước. Mã bảy ký tự là SHA-256 rút gọn của nội dung để minh họa lịch sử, không phải ID commit Git. |
| `skills` | Tối đa 16 công nghệ, tối đa tám ô mỗi hàng. Mười mục hiện tại chia thành hai hàng bằng nhau. Dùng tên có trong Simple Icons. Nếu thiếu logo, thêm nét vẽ trong `profile/lib/icons.mjs`. Build dừng khi không có icon. |
| `projects` | Tối đa bốn repo công khai do tài khoản sở hữu, bỏ qua fork. Dùng tên chính xác trong snapshot. Icon có `rocket`, `bot`, `cube`, `gear`. Mô tả và tags tùy chọn, dự phòng bằng description và topics từ GitHub. |
| `links` | URL `https://` hoặc `mailto:`. Để chuỗi trống sẽ ẩn nút. Các nút còn lại tự căn giữa. Hiển thị tối đa bốn liên kết theo thứ tự. |
| `themes`, `warrior` | Màu cho hai theme, cảnh nền và sprite. Giữ sáu mức `grid` và sáu màu `languages`. |
| `motion` | Bật hoặc tắt bằng `enabled`. `seconds` giới hạn trong 10–14 giây, `stagger` tạo độ lệch, `seed` và `particles` điều khiển nền. |

Chế độ mặc định `pixel` đọc `senni-pixel.png`, bản 115 × 115 đã tách nền từ ảnh do Senni cung cấp. Các mức sáng ánh xạ sang `themes.dark.portrait` và `themes.light.portrait`. `identity.logo` chọn PNG trong `profile/assets/`, để trống nếu cần ẩn logo. Không cần đưa ảnh gốc lên GitHub.

Để chuyển một ảnh mới sang chế độ chân dung tự động, đặt ảnh trong `profile/assets/`, đổi `identity.portrait.mode` thành `portrait` và điền `file`. `crop` mặc định là `null` để sharp tự chọn vùng nổi bật. Có thể thay bằng `{"left":20,"top":20,"width":300,"height":300}` theo pixel thật. `removeBackground` loại các màu gần với góc trên trái, phù hợp với nền đơn sắc. Kết quả là lưới 92 × 92 với bảy sắc độ. Đổi lại `warrior` để dùng sprite. Ảnh đưa lên repo công khai cũng sẽ được công khai.

## Dữ liệu và nguồn

- Bản khởi tạo ngày 22/12/2026 dùng `source: github-public`. [Hồ sơ](https://github.com/SenniNguyen), [danh sách repository](https://api.github.com/users/SenniNguyen/repos?per_page=100) và [lịch GitHub](https://github.com/users/SenniNguyen/contributions) cung cấp số liệu và ngày hoạt động. Khoảng thống kê là 23/12/2025 đến hết ngày 22/12/2026 theo lịch được lưu.
- GitHub REST Search trả 66 commit với truy vấn `author:SenniNguyen author-date:2025-12-23..2026-12-22`. PR và issue dùng cùng tác giả, lọc `is:pr` hoặc `is:issue` và `created` trong khoảng đó. Search và GraphQL có thể đếm khác nhau do phạm vi lập chỉ mục.
- Trong sáu repo, chỉ [All-in-One-Bot-Discord](https://github.com/SenniNguyen/All-in-One-Bot-Discord) có ngôn ngữ được GitHub báo cáo. Bản đầu cộng kích thước năm file `.js` trên nhánh mặc định bằng `git ls-tree -rl HEAD` được 107.970 byte. Sau lần fetch có token, toàn bộ số byte lấy từ GraphQL. Tỷ lệ phân bổ dùng phương pháp phần dư lớn nhất, tối đa năm ngôn ngữ và nhóm Other. Ô biểu thị phần trăm byte đã làm tròn, không phải trình độ.
- Các mốc ban đầu lấy từ ngày tạo tài khoản, thời điểm tạo hai repo và [bản phát hành v1.7.9](https://github.com/SenniNguyen/SNLaucher-Releases/releases/tag/v1.7.9). Các mốc được giữ cố định cho đến khi sửa `story`.
- `SNLaucher-Releases` là tên GitHub thật. [README của repo](https://github.com/SenniNguyen/SNLaucher-Releases) gọi sản phẩm là SNLauncher và giới thiệu SNClient dưới dạng chế độ thử nghiệm. Repo phát hành chưa có ngôn ngữ chính, nên thẻ chỉ hiển thị những tag xác nhận được.
- Danh sách 10 kỹ năng do Senni cung cấp, độc lập với số liệu byte mã nguồn. Instagram, LinkedIn, email và URL repo SNClient độc lập vẫn để trống.
- [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) được đóng gói kèm [giấy phép OFL](profile/assets/fonts/OFL.txt). Logo công nghệ từ [Simple Icons](https://simpleicons.org/). Khi xem SVG, trình duyệt dùng dữ liệu nhúng sẵn.

## Cập nhật GitHub

`npm run fetch` sử dụng `GITHUB_TOKEN` trong môi trường. Chỉ dùng quyền đọc dữ liệu công khai khi chạy cá nhân. Không đưa token vào file cấu hình, lịch sử lệnh hoặc repo. Ví dụ cho PowerShell 7 để nhập kín trong một phiên:

```powershell
$env:GITHUB_TOKEN = Read-Host 'GitHub token' -MaskInput
try {
  npm.cmd run build
} finally {
  Remove-Item Env:GITHUB_TOKEN
}
```

`npm run build` thực hiện fetch, render và validate. Thiếu token sẽ giữ snapshot hiện có và trả mã 0 ở bước fetch. Khi chưa có snapshot, các thẻ sử dụng `profile/samples/github.json` sẽ có nhãn **Sample data**. Lỗi mạng, giới hạn API hoặc dữ liệu sai cấu trúc làm build dừng trước khi thay thế snapshot hợp lệ.

GraphQL lấy 365 ngày kết thúc vào ngày UTC hiện tại, dùng ngày GitHub trả về và tổng hợp commits, PR, issues trong cùng kỳ. Streak liên tục tính từ một contribution mỗi ngày. Hôm nay chưa đóng góp vẫn giữ chuỗi kết thúc hôm qua. Cả hai streak đều giới hạn trong khoảng hiển thị. Stars, số repo và ngôn ngữ lấy từ repo công khai do tài khoản sở hữu, loại fork. Followers, pinned repositories, mô tả và topics lưu trong JSON.

Sau khi bạn push, workflow chạy trên thay đổi nguồn ở `main`, mỗi ngày lúc 03:17 UTC, hoặc qua **Actions → Profile energy cards → Run workflow**. Workflow dùng `GITHUB_TOKEN` có sẵn. Lần chạy theo lịch giữ ngày snapshot trước nếu chỉ có ngày trống dịch chuyển và streak không đổi. Chạy thủ công để buộc cập nhật cửa sổ ngày. Chỉ khi `git diff --cached` có thay đổi, bot mới commit và push. Quy tắc bảo vệ nhánh có thể hạn chế quyền ghi của bot.

## Kiểm thử và đưa lên GitHub

```sh
npm test
npm run validate
npx playwright install chromium --only-shell
npm run screenshots
```

Ảnh lưu ở `screenshots/`, được bỏ qua trong Git. Thông tin kiểm tra bản đầu nằm tại [design-qa.md](design-qa.md). Sau khi xem trước và duyệt nội dung, chạy:

```sh
git status --short --branch
git remote -v
git add .gitattributes .gitignore .github/workflows/profile-cards.yml README.md CUSTOMIZATION.md design-qa.md package.json package-lock.json profile preview
git diff --cached --stat
git commit -m "feat: build Purple Ascension profile for SenniNguyen"
git push -u origin main
```

Remote `origin` cần trỏ tới `https://github.com/SenniNguyen/SenniNguyen.git`. Nếu nhánh trên GitHub đã có commit mới, đồng bộ và xem lại thay đổi trước khi push.
