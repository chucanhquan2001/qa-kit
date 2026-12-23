---
name: qa-doc
description: Viết tài liệu nghiệp vụ chức năng và hướng dẫn xuất tài liệu, báo cáo kiểm thử ra file Word sau khi test. Dùng khi người dùng yêu cầu viết tài liệu chức năng, xuất báo cáo test, xuất Word.
---

# Tài liệu và xuất Word

## Tài liệu nghiệp vụ (mỗi chức năng một bản, cập nhật dần)
1. Đọc `${CLAUDE_PLUGIN_ROOT}/references/spec-rules.md` (chuẩn 5 phần), rồi sửa `docs/<x>.md` theo khung `spec-template.md` cùng thư mục (chỉ đọc khung khi tạo tài liệu mới). Tài liệu đã có thì sửa đúng mục thay đổi, không viết lại cả file.
2. Viết cho người dùng nghiệp vụ: tên nút, tên màn hình đúng như giao diện; không nhắc API, tên file, tên biến.
3. Mô tả nghiệp vụ **đã được xác nhận**. Phần mềm chạy khác nghiệp vụ là lỗi, không sửa tài liệu theo. Điểm chưa rõ ghi `[CẦN XÁC NHẬN: câu hỏi cụ thể]` ngay tại chỗ, bản Word sẽ tô vàng.
4. Mỗi lần sửa: tăng `version`, cập nhật `updated_at`, thêm một dòng `history`, đưa `status` về `draft`.

## Báo cáo kiểm thử (mỗi lần chạy một bản)
Lấy từ `runs/<lần chạy>/result.yaml`; không mở lại ảnh bằng chứng. Số liệu và kết luận do trang xuất tính. Trang báo thiếu bằng chứng thì quay lại bổ sung, không đổi trạng thái cho qua.

## Xuất Word
Không tự dàn trang Word bằng cách khác. Hướng dẫn người dùng:
1. Mở file `xuat-tai-lieu.html` trong thư mục test bằng Chrome hoặc Edge (bấm đúp).
2. Bấm chọn thư mục, chọn chính thư mục test. Trình duyệt hỏi thì đồng ý: file chỉ được đọc trên máy, không gửi đi đâu.
3. Bấm **Tải** ở tài liệu cần lấy.
4. Mở bằng Word, được hỏi cập nhật trường thì chọn **Yes** để hiện số trang mục lục.

Trang báo lỗi ở tài liệu nào thì người dùng chép lại dòng lỗi vào chat; sửa dữ liệu theo đó rồi mời chọn lại thư mục. Tài liệu nghiệp vụ đã duyệt có thêm bản `.md` để đưa vào kho tài liệu AI.

**Dừng, đưa người dùng duyệt** trước khi ghi `approved`. Không tự gửi hay đăng tài liệu đi đâu.
