---
name: qa-run
description: Chạy bộ test case trên trình duyệt thật, chụp ảnh bằng chứng và ghi kết quả. Dùng khi người dùng yêu cầu chạy test, test lại, kiểm tra chức năng trên trình duyệt.
---

# Chạy test

Đọc `${CLAUDE_PLUGIN_ROOT}/references/safety.md` **trước khi mở trình duyệt**, và `references/formats.md` §3 cùng thư mục.

## Chuẩn bị
1. Bộ case phải `approved`. Còn `draft`: đề nghị duyệt trước; người dùng vẫn muốn chạy thử thì chạy và ghi rõ ở `limitations`.
2. Tạo `qa/runs/<YYYY-MM-DD>-<nn>-<chức-năng>/` với `result.yaml` và `evidence/`. Mỗi lần chạy một thư mục, không sửa lần chạy cũ.
3. Mở `base_url` bằng công cụ `qa-browser`. Gặp trang đăng nhập: mời người dùng tự đăng nhập trong cửa sổ đó, rồi dừng chờ. Mỗi vai trò đăng nhập lại một lần.
4. Có case `writes: true`: liệt kê sẽ tạo, sửa, hủy gì và ai có thể nhận thông báo, hỏi người dùng một lần cho cả nhóm.

## Từng case
1. Thao tác đúng `steps` như người dùng thật: bấm, gõ, chọn. Không gọi API hay chạy script để đi tắt.
2. Đối chiếu từng dòng `expected` với màn hình.
3. Che thông tin theo `mask_selectors`, chụp vào `evidence/<mã case>-<nn>.png`, rồi mở ảnh xem lại đã đúng màn hình cần chứng minh.
4. Ghi kết quả **ngay sau mỗi case**:
   - `pass`: đúng mọi dòng mong đợi **và** có ảnh.
   - `fail`: sai một dòng trở lên, thử lại một lần vẫn sai. Ghi lỗi kèm bước tái hiện.
   - `blocked`: thiếu tài khoản, dữ liệu, môi trường hỏng. Ghi lý do.
   - `not_run`: chưa làm. Ghi lý do.
5. Không sửa `expected` cho khớp với phần mềm. Thấy case viết sai: ghi `blocked`, nêu lý do, đề nghị sửa ở `qa-case`.

## Kết thúc
1. Dọn dữ liệu test do chính lần chạy này tạo. Không dọn được thì liệt kê mã ở `summary`.
2. Chạy `qa-doc.mjs check <case> <result>`.
3. **Dừng, đưa danh sách lỗi cho người dùng xác nhận** lỗi thật hay hiểu sai nghiệp vụ. Lỗi được xác nhận mới ghi `confirmed_by`.
