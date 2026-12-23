---
name: qa-case
description: Soạn hoặc cập nhật bộ test case nghiệp vụ cho một chức năng để người phụ trách duyệt. Dùng khi người dùng yêu cầu viết test case, kịch bản kiểm thử.
---

# Soạn test case

Đọc `project.yaml` (chưa có thì làm theo `qa-init`) và mục 2, 4 của `${CLAUDE_PLUGIN_ROOT}/references/formats.md`. Đã đọc trong phiên này thì không đọc lại.

1. **Thu thập nghiệp vụ:** tài liệu người dùng đưa, tài liệu trong `docs/`, nguồn ghi ở `knowledge`, rồi màn hình thật. Chỉ đọc phần nói về chức năng đang làm; đọc màn hình bằng chữ, chụp ảnh khi chữ không đủ rõ.
2. **Soạn** `cases/<chức-năng>.yaml` với `status: draft`, phủ các nhóm có liên quan: hiển thị, luồng chính, nhập sai, giá trị biên, phân quyền, hủy hoặc hoàn tác, ảnh hưởng chức năng khác. Mỗi dòng ở mục "Khi kết quả không như mong đợi" của tài liệu nghiệp vụ nên có case tương ứng.
3. **Kết quả mong đợi lấy từ nghiệp vụ, không lấy từ cách phần mềm đang chạy.** Ghi `source` cho từng case. Chỗ nghiệp vụ chưa nói rõ: ghi vào `open_questions` kèm cách tạm hiểu, không tự quyết.
4. Case tạo, sửa, xóa hoặc gửi duyệt dữ liệu: ghi `writes: true`.
5. Tự soát theo danh sách kiểm tra ở `formats.md` §4.
6. **Dừng, đưa người dùng duyệt.** Trình bày bảng tóm tắt (mã, tên, ưu tiên, có tạo dữ liệu) và mọi câu hỏi mở trong một tin nhắn, không chép lại toàn bộ file; mời trả lời gộp; nói cách lấy bản Word (xem `qa-doc`). Chỉ khi người dùng đồng ý mới ghi `status: approved`, `approved_by`, `approved_at`.

Sửa đúng case cần đổi, không viết lại cả file. Sửa bộ đã duyệt: tăng `version`, đưa về `draft`. Giữ nguyên mã case cũ, không dùng lại mã đã bỏ.
