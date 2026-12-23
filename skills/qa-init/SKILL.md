---
name: qa-init
description: Chuẩn bị thư mục test cho một dự án, tạo cấu hình và trang xuất Word. Dùng khi thư mục đang mở chưa có project.yaml hoặc người dùng muốn thiết lập QA.
---

# Chuẩn bị thư mục test

1. Đã có `project.yaml`: đọc, báo mục còn thiếu, không ghi đè.
2. Thư mục đang mở là repo mã nguồn: đề nghị người dùng mở một thư mục riêng để lưu tài liệu test, rồi dừng.
3. Hỏi gọn trong một lần những gì chưa biết: tên dự án, link môi trường test, vai trò cần kiểm, thao tác cấm, tên công ty và bộ phận in trên tài liệu. Thiếu thì để trống, không đoán.
4. Tạo `project.yaml` theo `${CLAUDE_PLUGIN_ROOT}/references/formats.md` §1 và các thư mục `cases`, `runs`, `docs`.
5. Chép `${CLAUDE_PLUGIN_ROOT}/exporter/xuat-tai-lieu.html` vào thư mục đang mở (chép file, không đọc nội dung). File đã có thì chép đè để lấy bản mới.

Không hỏi và không ghi mật khẩu, token vào bất kỳ file nào.
