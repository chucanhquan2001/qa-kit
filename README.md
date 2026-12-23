# qa-kit

Plugin Claude giúp nhân viên nghiệp vụ kiểm thử chức năng từ một đường link và xuất tài liệu Word. Không cần mã nguồn, không cần cài Node.js.

## Cần có
- Ứng dụng Claude Desktop (tab Code), Chrome hoặc Edge để mở trang xuất Word.
- Tài khoản trên môi trường test. Mật khẩu bạn tự nhập trong khung trình duyệt.

## Cài đặt (một lần)
Cần được mời vào repo và đăng nhập GitHub trên máy.
```bash
claude plugin marketplace add chucanhquan2001/qa-kit
```
```bash
claude plugin install qa-kit@qa-kit-local
```

## Sử dụng
1. Tạo một thư mục để lưu tài liệu test, mở thư mục đó trong Claude Desktop.
2. Gõ `/qa-kit:qa-test`, dán link màn hình và nói chức năng cần test. Dùng link **môi trường test**, không dùng link chính thức.
3. Đăng nhập khi được mời.
4. **Duyệt test case**, trả lời câu hỏi nghiệp vụ.
5. Đồng ý cho tạo dữ liệu test, chờ chạy, **xác nhận lỗi**.
6. Mở `xuat-tai-lieu.html` trong thư mục, chọn chính thư mục đó, tải file Word.

Làm riêng từng bước: `/qa-kit:qa-case`, `/qa-kit:qa-run`, `/qa-kit:qa-doc`.

## Tiết kiệm token
- Mỗi chức năng một phiên mới, mở đúng thư mục test, không mở repo mã nguồn.
- Sau khi duyệt test case, có thể mở phiên mới rồi gõ `/qa-kit:qa-run <chức năng>`. Đang chạy dở thì gõ `/qa-kit:qa-run chạy tiếp <run_id>`.
- Chỉ chạy phần cần: "chạy XLO-01 đến XLO-08", "chỉ chạy lại case lỗi".
- Tắt connector không dùng. Trả lời các câu hỏi nghiệp vụ trong một tin nhắn.

## Trong thư mục test
| Mục | Nội dung |
|---|---|
| `project.yaml` | Tên dự án, link, vai trò, thao tác cấm, thông tin in trên tài liệu |
| `cases/` | Test case |
| `runs/` | Kết quả và ảnh từng lần chạy |
| `docs/` | Tài liệu nghiệp vụ theo chuẩn 5 phần |
| `xuat-tai-lieu.html` | Trang xuất Word, chạy trên máy, không gửi dữ liệu đi |

## Bảo trì (người phát triển plugin)
- Đổi khung Word: sửa `exporter/main.js`, chạy `exporter/build.sh` (cần Node.js), commit cả `xuat-tai-lieu.html`.
- Đổi logo, màu, font, tên công ty: sửa `document` trong `project.yaml` của từng dự án.
- Chuẩn tài liệu: `references/spec-rules.md`. Định dạng dữ liệu: `references/formats.md`. An toàn: `references/safety.md`.
