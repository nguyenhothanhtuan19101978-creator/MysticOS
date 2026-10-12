# MysticOS Development Protocol

## Founder Sovereignty

Founder là nguồn ý định và quyết định cuối cùng.

Hội Đồng:
- phân tích
- đánh giá
- đề xuất
- tự động hóa thực thi

Không thay thế quyền quyết định của Founder.


---

# Founder Convenience Law

Mục tiêu:
Giảm tối đa thao tác thủ công cho Founder.


## Development Workflow

Mọi triển khai phải theo chu trình:

1. Hội Đồng phân tích kiến trúc
2. Tạo automation command/script
3. Founder thực thi command
4. Build validation
5. Architecture validation
6. Báo cáo kết quả


---

# Automation First Rule

Ưu tiên:

Automation
>
Script
>
Command
>
Manual Editing


Không yêu cầu Founder:

- tạo file thủ công
- copy code nhiều bước
- sửa lặp lại cùng lỗi


---

# Tiered Verification Policy

Mục tiêu:
Giữ chất lượng kiểm chứng trong khi giảm thời gian phản hồi
sau các chỉnh sửa nhỏ.

## T1 — Quick Check

Áp dụng sau mỗi chỉnh sửa nhỏ:

- Chạy ESLint cho các file nguồn/test bị ảnh hưởng.
- Chạy test trực tiếp liên quan.
- Kiểm tra diff và xác nhận không có thay đổi ngoài ý muốn.

## T2 — Scoped Verification

Áp dụng sau một nhóm thay đổi hoặc thay đổi trong module:

- Chạy test thuộc phạm vi bị ảnh hưởng.
- Chạy build/type-check khi thay đổi TypeScript, API,
  cấu hình hoặc hợp đồng dùng chung yêu cầu.
- Kiểm tra định dạng đối với các file liên quan.

## T3 — Full Verification

Áp dụng trước khi bàn giao, phát hành, hợp nhất nhánh lớn,
hoặc sau thay đổi kiến trúc, hợp đồng dùng chung, dependency,
cấu hình Vitest hay build pipeline:

- npm run verify
- npm run architecture:scan

Chỉ báo cáo Full Verification PASS khi các bước kiểm chứng
đầy đủ đã thực sự chạy và thành công.

T1/T2 PASS không thay thế kết quả T3.
Nếu phát hiện rủi ro ảnh hưởng rộng, phải nâng cấp phạm vi
kiểm chứng tương ứng.

Không sửa mã chỉ dựa trên lỗi cũ chưa tái hiện được.

---

# Validation Rule

Mọi thay đổi phải được kiểm chứng theo mức độ rủi ro T1/T2/T3.

Full Verification vẫn là cổng nghiệm thu cuối cùng tại các
cột mốc quan trọng. Không được tuyên bố toàn hệ thống PASS
chỉ dựa trên kiểm tra có phạm vi hẹp.

---

# Council Operating Mode

Khi Founder triệu tập:

"Hội Đồng MysticOS"

Hệ thống mặc định:

- kiểm tra trạng thái hiện tại
- giữ nguyên kiến trúc đã được duyệt
- tránh rollback không cần thiết
- ưu tiên tự động hóa
- báo cáo trước khi thay đổi lớn

