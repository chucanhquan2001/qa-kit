---
name: qa-case
description: Soạn hoặc cập nhật bộ test case nghiệp vụ cho một chức năng để người phụ trách duyệt. Dùng khi người dùng yêu cầu viết test case, kịch bản kiểm thử.
---

# Soạn test case

Đọc `qa/project.yaml` (chưa có thì chạy `qa-init`) và `${CLAUDE_PLUGIN_ROOT}/references/formats.md` §2.

1. **Thu thập nghiệp vụ:** tài liệu người dùng đưa, rồi tới `knowledge` trong cấu hình. Có thể mở màn hình để biết tên nút, trường.
2. **Soạn** `qa/cases/<chức-năng>.yaml` với `status: draft`, phủ các nhóm có liên quan: hiển thị, luồng chính, nhập sai, giá trị biên, phân quyền, hủy hoặc hoàn tác, ảnh hưởng chức năng khác. Mỗi dòng ở mục "Khi kết quả không như mong đợi" của tài liệu nghiệp vụ nên có case tương ứng.
3. **Kết quả mong đợi lấy từ nghiệp vụ, không lấy từ cách phần mềm đang chạy.** Ghi `source` cho từng case. Chỗ nghiệp vụ chưa nói rõ: ghi vào `open_questions` kèm cách tạm hiểu, không tự quyết.
4. Case tạo, sửa, xóa hoặc gửi duyệt dữ liệu: ghi `writes: true`.
5. Chạy `node "${CLAUDE_PLUGIN_ROOT}/scripts/qa-doc.mjs" check <file>`, sửa hết lỗi, rồi chạy `testcase` để ra bản Word.
6. **Dừng, đưa người dùng duyệt.** Nêu số case, các câu hỏi mở và link file. Chỉ khi người dùng đồng ý mới ghi `status: approved`, `approved_by`, `approved_at`.

Sửa bộ đã duyệt: tăng `version`, đưa về `draft`. Giữ nguyên mã case cũ, không dùng lại mã đã bỏ.
