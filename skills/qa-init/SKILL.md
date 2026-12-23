---
name: qa-init
description: Tạo thư mục qa/ và cấu hình kiểm thử cho một dự án mới. Dùng khi dự án chưa có qa/project.yaml hoặc người dùng muốn thiết lập QA.
---

# Thiết lập QA cho dự án

1. Nếu đã có `qa/project.yaml`: đọc, báo mục còn thiếu, không ghi đè.
2. Hỏi người dùng những gì chưa biết: tên dự án, URL môi trường test, các vai trò cần kiểm, nguồn tài liệu nghiệp vụ, tên công ty và bộ phận in trên tài liệu, thao tác cấm.
3. Tạo `qa/project.yaml` theo `${CLAUDE_PLUGIN_ROOT}/references/formats.md` §1, cùng các thư mục `qa/cases`, `qa/runs`, `qa/docs`.
4. Tạo `qa/.gitignore` gồm: `.browser-profile/`, `.tmp/`, `output/`, `runs/*/evidence/`.
5. Đọc lại cấu hình cho người dùng xác nhận. Môi trường là production thì dừng: bộ này chỉ dùng cho môi trường test.

Không hỏi và không ghi mật khẩu, token vào bất kỳ file nào.
