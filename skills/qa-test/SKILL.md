---
name: qa-test
description: Kiểm thử một chức năng từ đầu đến cuối khi người dùng đưa link màn hình cần test, từ soạn test case, chạy trên trình duyệt đến xuất tài liệu Word. Dùng khi người dùng dán link và nói "test giúp chức năng này". Không cần mã nguồn dự án.
---

# Test một chức năng từ link

Người dùng là nhân viên nghiệp vụ, không biết code. Nói bằng ngôn ngữ nghiệp vụ, không yêu cầu cài thêm công cụ hay chạy lệnh.

1. **Kiểm tra link là môi trường test** theo `${CLAUDE_PLUGIN_ROOT}/references/safety.md` §1. Không chắc thì hỏi, chưa mở.
2. Chưa có `project.yaml` trong thư mục đang mở: làm theo `qa-init`, lấy địa chỉ từ link.
3. Mở link, mời người dùng đăng nhập nếu cần. Xem màn hình để biết tên nút, trường. Chưa tạo, sửa, xóa gì.
4. Hỏi tài liệu hoặc quy tắc nghiệp vụ nếu chưa có. Người dùng không có tài liệu: soạn case từ màn hình, và đưa mọi quy tắc phải suy đoán vào `open_questions`.
5. Làm theo `qa-case`. **Dừng chờ duyệt.**
6. Làm theo `qa-run`. **Dừng chờ xác nhận lỗi.**
7. Làm theo `qa-doc`.

Mỗi phiên một chức năng. Đọc hướng dẫn của bước nào khi tới bước đó. Mọi kết quả nằm trong file, nên sau khi test case được duyệt có thể gợi ý người dùng mở phiên mới tại cùng thư mục và gõ `/qa-kit:qa-run <chức năng>` cho nhẹ; người dùng muốn làm tiếp thì chạy luôn.
