---
name: qa-run
description: Chạy bộ test case trên trình duyệt thật, chụp ảnh bằng chứng và ghi kết quả. Dùng khi người dùng yêu cầu chạy test, test lại, kiểm tra chức năng trên trình duyệt.
---

# Chạy test

Đọc `${CLAUDE_PLUGIN_ROOT}/references/safety.md` **trước khi mở trình duyệt**, và `references/formats.md` §3 cùng thư mục.

## Trình duyệt
Dùng trình duyệt có sẵn của ứng dụng Claude Desktop (công cụ `mcp__Claude_Browser__*`). Không có thì dùng Claude in Chrome. Không có cả hai: báo người dùng mở phiên trong Claude Desktop, không cài công cụ khác.

## Chuẩn bị
1. Bộ case phải `approved`. Còn `draft`: đề nghị duyệt trước; người dùng vẫn muốn chạy thử thì chạy và ghi rõ ở `limitations`.
2. Tạo `runs/<YYYY-MM-DD>-<nn>-<chức-năng>/` gồm `result.yaml`, `evidence/` và **bản sao bộ case lúc chạy** tên `cases.yaml`. Mỗi lần chạy một thư mục, không sửa lần chạy cũ.
3. Mở `base_url`. Gặp trang đăng nhập: mời người dùng tự đăng nhập trong khung trình duyệt, rồi dừng chờ. Mỗi vai trò đăng nhập lại một lần.
4. Có case `writes: true`: liệt kê sẽ tạo, sửa, hủy gì và ai có thể nhận thông báo, hỏi người dùng một lần cho cả nhóm.

## Từng case
1. Thao tác đúng `steps` như người dùng thật: bấm, gõ, chọn. Không gọi API hay chạy script để đi tắt.
2. Đối chiếu từng dòng `expected` với màn hình.
3. Che thông tin theo `mask_selectors`, chụp cỡ đầy đủ. Kết quả chụp có ghi đường dẫn file ảnh (`source:`): chép file đó vào `evidence/<mã case>-<nn>.jpg`, giữ đúng đuôi. Không thấy đường dẫn file: ghi case là `blocked`, không ghi `pass`.
4. Xem lại ảnh đã đúng màn hình cần chứng minh.
5. Ghi kết quả **ngay sau mỗi case**:
   - `pass`: đúng mọi dòng mong đợi **và** có ảnh.
   - `fail`: sai một dòng trở lên, thử lại một lần vẫn sai. Case có tạo dữ liệu thì không thử lại trước khi kiểm tra dữ liệu đã được tạo chưa. Ghi lỗi kèm bước tái hiện.
   - `blocked`: thiếu tài khoản, dữ liệu, môi trường hỏng. Ghi lý do.
   - `not_run`: chưa làm. Ghi lý do.
6. Không sửa `expected` cho khớp với phần mềm. Thấy case viết sai: ghi `blocked`, nêu lý do, đề nghị sửa ở `qa-case`.

## Kết thúc
1. Dọn dữ liệu test do chính lần chạy này tạo. Không dọn được thì liệt kê mã ở `summary`.
2. Tự soát theo `formats.md` §4.
3. **Dừng, đưa danh sách lỗi cho người dùng xác nhận** lỗi thật hay hiểu sai nghiệp vụ. Lỗi được xác nhận mới ghi `confirmed_by`.
