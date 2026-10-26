# Sổ tay kỹ thuật MysticOS

Sổ tay thao tác nhanh cho repo `MysticOS`, tập trung vào package `ui/command-center`. Hãy kiểm tra trạng thái Git trước khi sửa hoặc đồng bộ; lệnh build/test không tự chứng minh toàn bộ hệ thống đang khỏe.

## 1. Bản đồ và tài liệu nền

Dùng tài liệu hiện có làm bản đồ chính, không duy trì một bản kiến trúc thứ hai:

- [Project Atlas](../PROJECT_ATLAS.md) — cấu trúc repo, các hệ thống và quy trình phát triển ở mức tổng quan.
- [Universe Map](../UNIVERSE_MAP.md) — các Space và quan hệ giữa chúng.
- [Architecture Blueprint](../%F0%9F%93%98%20Architecture-Blueprint.md) — blueprint kiến trúc.
- [Kernel](../architecture/kernel.md), [Runtime](../architecture/runtime.md), [Plugin Runtime](../architecture/plugin-runtime.md), [Decision Engine](../architecture/decision-engine.md) — chi tiết kỹ thuật theo subsystem.
- [PowerShell health checks](../../ui/command-center/docs/operations/powershell-health-check.md) — lệnh lint, TypeScript, build và test dùng trực tiếp trên Windows.
- [CI workflow](../../.github/workflows/python-app.yml) — pipeline GitHub Actions hiện tại.

## 2. Clone trên Windows

Repo có các đường dẫn chỉ khác nhau chữ hoa/chữ thường, ví dụ `README.md` và `readme.md`. Trên Windows, bật case sensitivity cho thư mục checkout **trước khi clone** để Git giữ đủ cả hai tên.

```powershell
New-Item -ItemType Directory -Path 'D:\MysticOS-Máy 1' -Force | Out-Null
fsutil.exe file setCaseSensitiveInfo 'D:\MysticOS-Máy 1' enable
fsutil.exe file queryCaseSensitiveInfo 'D:\MysticOS-Máy 1'
git clone --single-branch --branch 'test/pr12-integrated' `
  'https://github.com/nguyenhothanhtuan19101978-creator/MysticOS.git' `
  'D:\MysticOS-Máy 1'
```

Clone xong, vào package Command Center:

```powershell
Set-Location 'D:\MysticOS-Máy 1\ui\command-center'
git status --short --branch
git log -1 --oneline
```

Nếu clone đã tồn tại và Git báo thiếu các README trùng tên, hãy clone lại vào thư mục trống đã bật case sensitivity; đừng tiếp tục trên checkout thiếu file.

## 3. Môi trường và cài đặt

`package.json` khai báo Node `24.18.x`, npm `11.16.x` và `package-lock.json` được commit. Kiểm tra phiên bản rồi cài đúng lockfile:

```powershell
node --version
npm --version
npm ci
```

## 4. Cấu hình và khởi động

Ứng dụng dùng Vite. Chạy từ `ui/command-center`:

```powershell
npm run dev
```

Hai biến dưới đây chỉ dùng khi cần mở endpoint kiểm tra Reality trên Vite dev server:

- `MYSTICOS_REALITY_TARGET_URL`: URL trang Reality mà trình kiểm tra được phép mở.
- `MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS`: danh sách hostname cho phép, phân cách bằng dấu phẩy.

Vite không đăng ký endpoint nếu thiếu một trong hai biến. Bộ E2E tự đặt các biến này cho máy chủ local của nó; server ứng dụng dùng cổng `5173`, trang Reality riêng dùng `5174`. Chỉ thêm hostname thực sự cần thiết vào allowlist.

Thứ tự boot có ý nghĩa: `bootstrap()` tạo và đăng ký `WorldService`; sau đó `GenesisBoot()` mới đăng ký các world. Nếu browser báo `WorldService not initialized`, kiểm tra thứ tự này trong `src/main.tsx`.

## 5. Kiểm tra thường ngày

Các lệnh chi tiết và cách đọc exit code nằm ở [PowerShell health checks](../../ui/command-center/docs/operations/powershell-health-check.md). Các script package chính:

```powershell
npm run lint
npm run build
npm test
```

`npm run build` chạy TypeScript project build trước Vite production build. `npm test` chạy toàn bộ Vitest; khi điều tra lỗi, ưu tiên truyền đường dẫn các test liên quan để tránh chạy lại cả suite dài.

## 6. E2E và Playwright

Package khai báo Playwright. Trên máy mới, cài Chromium cho Playwright nếu trình duyệt chưa có:

```powershell
& .\node_modules\.bin\playwright.cmd install chromium
```

Chạy nhóm test E2E được liệt kê trong cấu hình riêng:

```powershell
& .\node_modules\.bin\vitest.cmd --config .\vitest.e2e.config.ts run
```

Một số test tạo Vite server riêng; các cổng `5173`/`5174` do `src/test/e2e/ViteE2ERuntime.ts` quản lý, còn test chẩn đoán isolated có thể dùng `5193`. Nếu test timeout, xem trước các dòng browser console/page error và phản hồi HTTP của module; timeout ở selector thường là triệu chứng của lỗi boot hoặc module không tải được.

## 7. CI, Git hooks và trạng thái script

Workflow `.github/workflows/python-app.yml` chạy khi push hoặc pull request vào `main`. Job Command Center thực hiện `npm ci`, `npm test`, `npm run lint`, `npm run build` trên Ubuntu. Hiện workflow dùng Node `22`, nhưng package yêu cầu Node `24.18.x` và npm `11.16.x`; đây là chênh lệch cấu hình cần được thống nhất, không tự suy ra rằng môi trường CI giống máy local.

Package có script `hooks:install`, đặt `core.hooksPath` thành `.githooks`; tuy nhiên checkout hiện tại **không có thư mục `.githooks`**, vì vậy chưa có hook thực tế để cài. Đừng xem hook đã hoạt động chỉ vì script này tồn tại.

Trong checkout máy 1, `scripts/verify.ps1` và `scripts/format-changed.mjs` đã được chép từ repo nguồn `D:\Tuấn\Mystic\MysticOS\ui\command-center\scripts`. `format:check` thành công sau khi chạy Prettier trên `scripts/format-changed.mjs`. Tuy nhiên, `npm run build` và `npm test` không tìm thấy `tsc`/`vitest` qua npm script, dù binary cục bộ có sẵn. Gọi trực tiếp `tsc.cmd -b` và `vite.cmd build` đã thành công. Cập nhật `verify.ps1` để gọi `node_modules/.bin/tsc.cmd`, `vite.cmd`, `vitest.cmd` trực tiếp; chỉ ghi nhận `npm run verify` đạt sau khi có kết quả cuối của lần chạy hiện tại.

## 8. Sự cố hay gặp

| Triệu chứng | Kiểm tra / xử lý |
|---|---|
| `'eslint' is not recognized` | Chạy `npm ci`, sau đó dùng `npm run lint` hoặc lệnh `eslint.cmd` trong trang health-check. |
| `npm tsc -b` báo Unknown command | Đây không phải lệnh npm; dùng lệnh `tsc.cmd -b` trong trang health-check. |
| `npm run build` báo `tsc` không nhận diện hoặc `npm test` báo `vitest` không nhận diện | Kiểm tra `Test-Path .\node_modules\.bin\tsc.cmd` / `vitest.cmd`; nếu có, chạy binary cục bộ trực tiếp. Sửa `scripts/verify.ps1` gọi binary cục bộ để bước verify không phụ thuộc PATH của npm script. |
| README trùng chữ hoa/thường bị bỏ sót | Bật case sensitivity trên thư mục checkout rồi clone lại vào thư mục trống. |
| Browser báo `WorldService not initialized` | Đảm bảo `bootstrap()` chạy trước `GenesisBoot()`/`registerWorld()`, rồi đọc browser console để tìm lỗi khởi tạo tiếp theo. |
| E2E không tải được script hoặc timeout | Kiểm tra request URL/status, `pageerror`, cổng E2E và việc Playwright Chromium đã cài. |
| CI không khớp phiên bản Node local | Đối chiếu `package.json` với `node-version` trong workflow; hiện chúng khác nhau. |

Cập nhật sổ tay khi package script, workflow CI, biến môi trường hoặc quy trình clone thay đổi. Không ghi trạng thái test “đạt” cố định ở đây; kết quả phụ thuộc revision và môi trường chạy.


## 9. Làm việc trên hai máy: commit, push và đồng bộ

`MysticOS-Máy 1` là tên checkout local trên máy 1; đây vẫn là repo MysticOS dùng chung qua remote GitHub. Ghi riêng đường dẫn và khác biệt môi trường từng máy khi đã xác minh. Sau khi làm việc trên một máy, kiểm tra thay đổi và nhánh trước khi commit:

```powershell
Set-Location 'D:\MysticOS-Máy 1'
git status --short --branch
git branch --show-current
git remote -v
git diff --check
git diff --stat
git diff
```

Stage đúng các file đã xem xét, kiểm tra staged diff rồi commit:

```powershell
git add -- 'path/to/file-one' 'path/to/file-two'
git diff --cached --check
git diff --cached
git commit -m 'fix: describe the change'
git log -1 --oneline
```

Đẩy nhánh hiện tại lên remote và xác nhận trạng thái:

```powershell
$branch = git branch --show-current
git push -u origin $branch
git status --short --branch
```

Trên máy còn lại, trước khi lấy commit mới, xác nhận đúng repo và nhánh, kiểm tra working tree sạch, rồi mới fetch/pull:

```powershell
git status --short --branch
git branch --show-current
git fetch origin
git pull --ff-only
git status --short --branch
```

Với nhánh đã có upstream, dùng `git push` là đủ. Không force-push hoặc đồng bộ khi còn thay đổi chưa hiểu rõ; không stage secrets, file build hoặc thay đổi ngoài phạm vi.


