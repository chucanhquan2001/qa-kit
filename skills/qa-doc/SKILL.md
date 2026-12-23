---
name: qa-doc
description: Cập nhật tài liệu nghiệp vụ chức năng và xuất báo cáo kiểm thử ra file Word sau khi test. Dùng khi người dùng yêu cầu viết tài liệu chức năng, xuất báo cáo test, xuất Word.
---

# Xuất tài liệu

Hai tài liệu tách biệt, đều do script dựng. Không tự dàn trang Word bằng cách khác.

## Báo cáo kiểm thử (mỗi lần chạy một bản)
`node "${CLAUDE_PLUGIN_ROOT}/scripts/qa-doc.mjs" report qa/cases/<x>.yaml qa/runs/<lần>/result.yaml`

Số liệu và kết luận do script tính. Script báo thiếu bằng chứng thì quay lại bổ sung, không đổi trạng thái cho qua.

## Tài liệu nghiệp vụ (mỗi chức năng một bản, cập nhật dần)
1. Đọc `${CLAUDE_PLUGIN_ROOT}/references/spec-rules.md` (chuẩn 5 phần), rồi sửa `qa/docs/<x>.md` theo khung `spec-template.md` cùng thư mục.
2. Viết cho người dùng nghiệp vụ: tên nút, tên màn hình đúng như giao diện; không nhắc API, tên file, tên biến.
3. Mô tả nghiệp vụ **đã được xác nhận**. Phần mềm chạy khác nghiệp vụ là lỗi, không sửa tài liệu theo. Điểm chưa rõ ghi `[CẦN XÁC NHẬN: câu hỏi cụ thể]` ngay tại chỗ, bản Word sẽ tô vàng.
4. Mỗi lần sửa: tăng `version`, cập nhật `updated_at`, thêm một dòng `history`, đưa `status` về `draft`.
5. Chạy `qa-doc.mjs spec qa/docs/<x>.md`.

File Word ở `qa/output/`. Tài liệu đã duyệt có thêm bản `.md` để người dùng đưa vào kho tài liệu AI. Nhắc người dùng: khi mở lần đầu, Word hỏi cập nhật trường thì chọn **Yes** để hiện số trang mục lục.

**Dừng, đưa người dùng duyệt** trước khi ghi `approved`. Không tự gửi hay đăng tài liệu đi đâu.
