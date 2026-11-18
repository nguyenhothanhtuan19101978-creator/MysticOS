# MysticOS Ghi Chú Chung — Wireframes và luồng màn hình

- Status: Wireframe đề xuất; cần chủ sở hữu duyệt trước khi code
- Date: 2026-11-18
- Branch: `main`
- Related: [UX/UI Specification](./SHARED_NOTES_UI_UX_SPEC.md), [Temple Integration Review](./SHARED_NOTES_TEMPLE_INTEGRATION_REVIEW.md)

## 1. Phạm vi và nguyên tắc

Đây là wireframe cấu trúc, không phải ảnh chụp hay thiết kế pixel-perfect. Kích thước, vị trí launcher, breakpoint và z-index cuối cùng phải được xác nhận trên runtime Temple thực tế.

- Một Workspace, hai máy Pilot được duyệt.
- Local-first; ghi chú luôn được lưu cục bộ trước.
- Trình soạn thảo plain-text.
- Overlay độc lập; đóng lại phải giữ nguyên trạng thái MysticOS phía dưới.
- Không hiển thị plaintext cho Hub.
- Chưa có source code, backend, Cloudflare resource hoặc dữ liệu thật nào được tạo.

## 2. Màn hình chính — desktop

Khung logic ba vùng, không ấn định pixel:

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│  MYSTICOS / GHI CHÚ CHUNG     Workspace: Chung                 [Thiết bị] [×] │
├───────────────────────┬──────────────────────────────────┬───────────────────┤
│  GHI CHÚ               │  TRÌNH SOẠN THẢO                 │  ĐỒNG BỘ          │
│                       │                                  │                   │
│  [ + Ghi chú mới ]     │  Tiêu đề ghi chú                 │  ● Đã lưu trên    │
│                       │  ____________________________    │    máy này        │
│  [ Tìm ghi chú... ]    │                                  │                   │
│                       │  Nội dung                         │  Máy: Máy 1       │
│  [Tất cả]              │  ____________________________    │  Hub: Ngoại tuyến │
│  [Chờ đồng bộ]         │  ____________________________    │  Chờ đồng bộ: 3   │
│  [Xung đột]            │  ____________________________    │  Lần xác nhận: —  │
│  [Đã xóa]              │                                  │                   │
│                       │                                  │  [Đồng bộ ngay]   │
│  ───────────────────  │                                  │  [Chi tiết]       │
│  Ý tưởng sản phẩm      │                                  │                   │
│  Chờ đồng bộ           │                                  │  [Quyền riêng tư] │
│  Ghi chú cuộc họp      │                                  │                   │
│  Đã đồng bộ            │                                  │                   │
│  Kế hoạch tuần         │                                  │                   │
│  Có xung đột           │                                  │                   │
└───────────────────────┴──────────────────────────────────┴───────────────────┘
```

### Hành vi

- Cột trái quản lý tìm kiếm, lọc và chọn ghi chú.
- Cột giữa là vùng viết chính; không có toolbar định dạng phong phú trong Pilot.
- Cột phải trình bày trạng thái máy hiện tại và Hub. Khi hẹp, vùng này chuyển thành status strip có thể mở rộng.
- Nút đóng chỉ đóng overlay; không xóa component state hoặc thay đổi trạng thái Reality Canvas.
- Khi overlay đóng, toàn bộ backdrop/hit target phải được gỡ khỏi hit-testing.

## 3. Launcher trong Temple

Visual review từ ảnh runtime MysticOS do chủ sở hữu cung cấp đã xác nhận vùng đặt launcher đề xuất ở góc dưới bên trái, đối xứng với nút `Activate` ở góc dưới bên phải. Đây là quyết định về vùng bố trí, chưa phải tọa độ pixel hoặc breakpoint cuối cùng. Nguyên tắc bố trí:
- Đặt trong vùng góc dưới bên trái, đối xứng về thị giác với nút `Activate` ở góc dưới bên phải.
- Là một control nhỏ dạng pill, độc lập, dễ nhận biết; dùng nền kính mờ nhẹ và nhãn **Ghi Chú Chung**.
- Tránh vùng góc trên bên phải hiện dành cho Council consultation (khoảng top 84px/right 24px tại source đã rà soát).
- Không thêm launcher bằng cách đổi outer shell thành vùng pointer-interactive.
- Chỉ vùng hitbox của launcher bật pointer events.
- Có tooltip/accessible name **Mở Ghi Chú Chung**; không phụ thuộc hover.

Minh họa quan hệ lớp:

```text
Temple shell (outer pointer-transparent)
  ├─ Reality Canvas / scene interactions (unchanged)
  ├─ Command surface (unchanged, pointer-transparent layer)
  ├─ Council consultation (unchanged)
  ├─ Ghi Chú Chung launcher (small interactive hitbox)
  └─ Ghi Chú Chung overlay (mounted and interactive only while open)
```

## 4. Màn hình quản lý thiết bị

```text
┌──────────────────────────────────────────────────────────────────┐
│  THIẾT BỊ                                               [← Quay lại]│
├──────────────────────────────────────────────────────────────────┤
│  Workspace: Chung                                                 │
│  Hai thiết bị Pilot có quyền quản trị ngang nhau.                 │
│  Cảnh báo: tài khoản quản trị bị chiếm quyền có thể thêm/thu hồi   │
│  thiết bị khác.                                                    │
│                                                                  │
│  THIẾT BỊ ĐƯỢC DUYỆT                                              │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Máy 1 · Thiết bị này       QUẢN TRỊ · Đang hoạt động        │  │
│  │ Duyệt: …   Đồng bộ gần nhất: …                              │  │
│  └────────────────────────────────────────────────────────────┘  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │ Máy 2                     QUẢN TRỊ · Đang hoạt động         │  │
│  │ Duyệt: …   Đồng bộ gần nhất: …                              │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  [Phê duyệt thiết bị đang chờ]       [Xoay vòng khóa]              │
│  [Thu hồi thiết bị]                                               │
└──────────────────────────────────────────────────────────────────┘
```

Không hiển thị pairing code trong danh sách thiết bị. Không cho thêm thiết bị thứ ba trong Pilot. Thông tin định danh dài chỉ xuất hiện trong vùng chi tiết.

## 5. Phê duyệt thiết bị mới

```text
┌─────────────────────────────────────────────────────────────┐
│  XÁC NHẬN THIẾT BỊ                                         │
├─────────────────────────────────────────────────────────────┤
│  Tên thiết bị: Máy 2                                        │
│  Mã thiết bị: dev_…                                         │
│                                                             │
│  DẤU VÂN TAY KHÓA CÔNG KHAI                                 │
│  8F2A · 4C91 · 7D…                                          │
│                                                             │
│  Hãy so sánh dấu vân tay trên cả hai máy qua một kênh       │
│  đáng tin cậy trước khi phê duyệt.                          │
│                                                             │
│  [Từ chối]                              [Phê duyệt thiết bị] │
└─────────────────────────────────────────────────────────────┘
```

Fingerprint trên chỉ là chuỗi minh họa, không phải khóa thật. Màn hình triển khai phải lấy fingerprint từ public key thực và dùng định dạng/canonicalization được quy định trong hợp đồng crypto. Pairing code một lần, ngắn hạn; không log.

## 6. Cảnh báo không có khóa khôi phục

```text
┌──────────────────────────────────────────────────────────────┐
│  KHÔNG CÓ KHÓA KHÔI PHỤC                                     │
├──────────────────────────────────────────────────────────────┤
│  Ghi Chú Chung không có Recovery Secret hoặc Hub key escrow. │
│                                                              │
│  Nếu mất tất cả thiết bị được duyệt và khóa lưu trên các      │
│  thiết bị đó, ghi chú đã mã hóa sẽ không thể khôi phục.       │
│  Bản sao lưu chỉ chứa ciphertext không đủ để đọc lại dữ liệu.│
│                                                              │
│  ☐ Tôi hiểu và chấp nhận rủi ro mất dữ liệu vĩnh viễn.        │
│                                                              │
│  [Hủy]                              [Tiếp tục khởi tạo]       │
└──────────────────────────────────────────────────────────────┘
```

Checkbox không được chọn sẵn. Nút tiếp tục bị vô hiệu hóa cho đến khi người dùng chủ động xác nhận. Cảnh báo tương tự xuất hiện trước thao tác có thể xóa key store cuối cùng.

## 7. Xoay vòng khóa và mã hóa lại

```text
┌─────────────────────────────────────────────────────────────────┐
│  ĐANG MÃ HÓA LẠI DỮ LIỆU                                       │
├─────────────────────────────────────────────────────────────────┤
│  Thiết bị bị thu hồi: Máy 2                                     │
│  Epoch khóa: 4 → 5                                              │
│                                                                 │
│  Đã xác minh: 128 / 240 ghi chú và phiên bản lưu giữ            │
│  [███████████████----------------]  (chỉ hiển thị % nếu total)   │
│                                                                 │
│  Khóa cũ: ĐANG ĐƯỢC GIỮ                                         │
│  Backup mã hóa: Đang kiểm tra                                   │
│  Khả năng tiếp tục: Có                                          │
│                                                                 │
│  Không đóng/mất hồ sơ trình duyệt đang giữ khóa duy nhất.       │
│  Thiết bị đã thu hồi có thể vẫn giữ bản sao dữ liệu cũ.         │
│                                                                 │
│  [Ẩn cửa sổ]                         [Xem chi tiết tiến trình]  │
└─────────────────────────────────────────────────────────────────┘
```

Không giả lập phần trăm khi chưa biết tổng số. Trạng thái phải phân biệt đang chạy, tạm dừng, lỗi có thể tiếp tục, xác minh thất bại và hoàn tất. Không xóa khóa/ envelope cũ trước khi xác minh tất cả nội dung trong phạm vi và backup.

## 8. Xung đột phiên bản

```text
┌──────────────────────────────────────────────────────────────────┐
│  CẦN XỬ LÝ XUNG ĐỘT                                              │
├──────────────────────────────────────────────────────────────────┤
│  Ghi chú: Kế hoạch tuần                                          │
│                                                                  │
│  PHIÊN BẢN TRÊN HUB           PHIÊN BẢN TRÊN MÁY NÀY             │
│  [Nội dung giải mã cục bộ]    [Nội dung giải mã cục bộ]          │
│                                                                  │
│  [Giữ bản Hub] [Giữ bản máy này] [Tạo ghi chú hợp nhất mới]      │
│                                                                  │
│  Không phiên bản nào bị âm thầm ghi đè.                          │
└──────────────────────────────────────────────────────────────────┘
```

So sánh plaintext chỉ diễn ra cục bộ. Chọn phương án tạo operation mới và bảo toàn hai phiên bản nguồn theo data contract.

## 9. Responsive behavior

- Desktop rộng: ba vùng như wireframe chính.
- Tablet/hẹp: danh sách thành drawer hoặc màn hình riêng; editor vẫn là trọng tâm.
- Cột status chuyển thành thanh trạng thái thu gọn.
- Thiết bị, pairing, conflict và key rotation mở thành màn hình tập trung; không ép thành các cột hẹp.
- Không chốt breakpoint bằng phỏng đoán. Xác định sau khi xem viewport thật của hai máy và thử zoom/phóng to chữ.

## 10. Trạng thái cần có cho mọi màn hình

- Loading: nội dung tải cục bộ hoặc lazy chunk đang nạp.
- Empty: chưa có ghi chú / chưa có thiết bị chờ duyệt.
- Offline: ghi chú vẫn lưu cục bộ, Hub không truy cập được.
- Pending: Outbox còn operation chưa được Hub xác nhận.
- Error: giữ nguyên dữ liệu và cung cấp hành động thử lại.
- Revoked: thiết bị không thể sync.
- Migration paused/failed: không tuyên bố hoàn tất và không xóa khóa cũ.
- Reduced motion: bỏ scale/translate không cần thiết, giữ phản hồi trạng thái rõ ràng.

## 11. Những điểm cần xác nhận bằng mắt trên runtime

1. Xác nhận hitbox và khoảng cách pixel của launcher góc dưới bên trái trên runtime; vị trí vùng đã được xác nhận từ ảnh, nhưng tọa độ cuối cùng còn chờ kiểm tra viewport.
2. Kích thước tối thiểu cho ba vùng và điểm chuyển responsive.
3. Màu glass, viền, blur và độ tương phản với Temple scene thực tế.
4. Layering thực tế và focus behavior khi overlay mở/đóng.
5. Hiệu năng trên máy cấu hình thấp hơn.

Không thể kết luận các điểm này chỉ từ source review hoặc wireframe ASCII. Ảnh runtime đã được cung cấp và đủ để chọn vùng góc dưới bên trái. Cần kiểm tra trực tiếp trên viewport của hai máy trước khi chốt tọa độ pixel, kích thước, breakpoint và z-index.

## 12. Phạm vi phê duyệt

Wireframe này ghi nhận quyết định vị trí launcher ở cấp độ vùng bố trí, nhưng không phải phê duyệt triển khai. Source code, Hub, Cloudflare, DNS, deployment và real-data sync vẫn chưa được thay đổi. Chỉ bắt đầu code sau khi chủ sở hữu duyệt UI, security gates và phạm vi implementation riêng.


## 13. Machine 2 visual parity note

The owner confirmed that the Temple composition on Machine 2 is the same as the supplied runtime screenshot. For the current design stage, use the supplied screenshot as the shared visual reference for both Pilot machines. This is an owner-reported parity confirmation, not an independently inspected second screenshot. Exact viewport dimensions, browser zoom, safe areas and pixel-level launcher placement still need validation on both machines before implementation.
