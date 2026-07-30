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

# Validation Rule

Mọi thay đổi phải chạy:

npm run build

và:

npm run architecture:scan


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

