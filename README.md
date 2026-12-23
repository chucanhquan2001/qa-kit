# qa-kit

Plugin Claude Code giúp người không viết code kiểm thử nghiệp vụ trên trình duyệt và xuất tài liệu Word.

## Cần có
- Claude Code, Node.js 20 trở lên, Google Chrome.
- Tài khoản test cho từng vai trò. Mật khẩu do người test tự nhập trong trình duyệt.

## Cài đặt
Cần được mời vào repo và đăng nhập GitHub trên máy.
```bash
claude plugin marketplace add chucanhquan2001/qa-kit
```
```bash
claude plugin install qa-kit@qa-kit-local
```
Sau đó mở phiên Claude mới **tại thư mục gốc của dự án cần test**, không phải tại repo này.

## Sử dụng
| Bước | Gõ | Bạn làm |
|---|---|---|
| Thiết lập dự án (một lần) | `/qa-kit:qa-init` | Trả lời về URL, vai trò, vùng cấm |
| Soạn test case | `/qa-kit:qa-case <chức năng>` | **Duyệt test case**, trả lời câu hỏi nghiệp vụ |
| Chạy test | `/qa-kit:qa-run <chức năng>` | Đăng nhập, đồng ý tạo dữ liệu test, **xác nhận lỗi** |
| Xuất tài liệu | `/qa-kit:qa-doc <chức năng>` | **Duyệt tài liệu** |

Dữ liệu từng dự án nằm ở `qa/` của dự án đó; plugin không chứa thông tin dự án.

## Bảo trì
- Đổi khung tài liệu Word: sửa `scripts/qa-doc.src.mjs`, chạy `scripts/build.sh`, commit cả hai file.
- Đổi logo, màu, font, tên công ty: sửa `document` trong `qa/project.yaml`, không cần build.
- Chuẩn tài liệu nghiệp vụ 5 phần: `references/spec-rules.md`.
- Quy ước dữ liệu: `references/formats.md`. Quy tắc an toàn: `references/safety.md`.
