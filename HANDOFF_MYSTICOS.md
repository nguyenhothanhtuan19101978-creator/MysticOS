# MysticOS — Handoff / Chuyển máy

> Checkpoint được lập ngày 2026-12-13 (UTC). Nguồn đối chiếu: nhánh `main` trên GitHub.

## Trạng thái repository

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`
- Nhánh làm việc: `main`
- HEAD đã xác minh: `7a082b3004402420aef86148acb41f41e496747d`
- Commit: `test: cover runtime refresh during quiescence freeze`
- Parent: `f8ef608bb209ad79ee636f1d3e07fed2462aae0a`
- Trạng thái tại lần bàn giao: commit đã push lên `origin/main`; terminal xác nhận `## main...origin/main` (working tree sạch).

## Công việc vừa hoàn tất

1. `e6c07088` — `fix: hold quiescence lease through runtime startup`.
2. `f8ef608b` — `fix: hold quiescence lease through runtime refresh`.
3. `7a082b30` — `test: cover runtime refresh during quiescence freeze`.

Commit mới nhất chỉ bổ sung regression test trong:

`ui/command-center/tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorkerRuntime.test.ts`

Test xác minh refresh bị từ chối khi coordinator ở trạng thái `FREEZING`, runtime chuyển sang `recovery-required`, không đóng generation hiện tại hoặc chạy capture; sau khi freeze bị abort, refresh lại thành công và capture hoạt động.

## Kiểm chứng đã ghi nhận

Theo output terminal của phiên làm việc:

- Prettier: PASS.
- ESLint mục tiêu: PASS.
- TypeScript project build check: PASS.
- Vitest mục tiêu: 1 test file PASS, 42/42 tests PASS.
- `git diff --check`: PASS.
- `git push origin main`: thành công, `f8ef608b..7a082b30`.
- Trạng thái cuối: `main...origin/main`, không có thay đổi chưa commit.

Cảnh báo LF/CRLF xuất hiện với file test là cảnh báo chuyển đổi line ending của Git, không phải lỗi gate.

## Tiếp tục trên máy khác

Từ thư mục clone MysticOS:

1. Chuyển sang `main`.
2. Fetch và đồng bộ fast-forward từ `origin/main`.
3. Xác nhận HEAD bằng hoặc mới hơn `7a082b3004402420aef86148acb41f41e496747d`.
4. Đọc tài liệu này và tiếp tục từ nhiệm vụ kế tiếp.
5. Không chạy lại các gate đã PASS nếu không có thay đổi liên quan.

## Quy tắc làm việc

- Chỉ làm việc trực tiếp trên `main`; không tạo nhánh phụ hoặc PR.
- Đọc mã nguồn, log và cấu hình thực tế; ưu tiên GitHub làm nguồn đối chiếu.
- Bảo toàn dữ liệu và cấu trúc hiện có; không mở rộng phạm vi ngoài yêu cầu.
- Không kích hoạt hoặc theo dõi GitHub Actions CI.
- Chỉ kết luận DONE khi gate liên quan PASS và push `origin/main` thành công.
