---
name: qa-run
description: Chạy bộ test case trên trình duyệt thật, chụp ảnh bằng chứng và ghi kết quả. Dùng khi người dùng yêu cầu chạy test, test lại, kiểm tra chức năng trên trình duyệt.
---

# Chạy test

Đọc `${CLAUDE_PLUGIN_ROOT}/references/safety.md` **trước khi mở trình duyệt**, và chỉ mục 3 của `references/formats.md` cùng thư mục. Đã đọc trong phiên này thì không đọc lại.

## Trình duyệt
Dùng trình duyệt có sẵn của ứng dụng Claude Desktop (công cụ `mcp__Claude_Browser__*`). Không có thì dùng Claude in Chrome. Không có cả hai: báo người dùng mở phiên trong Claude Desktop, không cài công cụ khác.

Thao tác tiết kiệm token:
- **Đọc trang bằng chữ** (`find`, `read_page`, `get_page_text`) để tìm nút và đối chiếu chữ, số, trạng thái. Trang dài thì đọc riêng vùng cần xem. Chỉ chụp ảnh khi cần bằng chứng, hoặc khi phải nhìn màu sắc, bố cục, hay chữ đọc được không rõ.
- **Gộp các bước đã biết trước** vào một lần `browser_batch`. Dừng lô trước nút lưu, gửi, hủy, xóa để kiểm tra dữ liệu đã nhập; bấm nút đó rồi đọc kết quả.
- Đọc trang lại sau khi màn hình đổi; không đọc lại khi chưa có gì đổi.

## Chuẩn bị
1. Bộ case phải `approved`. Còn `draft`: đề nghị duyệt trước; người dùng vẫn muốn chạy thử thì chạy và ghi rõ ở `limitations`.
2. Tạo `runs/<YYYY-MM-DD>-<nn>-<chức-năng>/` gồm `result.yaml`, `evidence/` và **bản sao bộ case lúc chạy** tên `cases.yaml`. Dùng lệnh chép file, không viết lại nội dung. Mỗi lần chạy một thư mục, không sửa lần chạy đã kết thúc. Lần chạy còn dở thì làm theo mục "Chạy tiếp".
3. Mở `base_url`. Gặp trang đăng nhập: mời người dùng tự đăng nhập trong khung trình duyệt, rồi dừng chờ. Mỗi vai trò đăng nhập lại một lần.
4. Có case `writes: true`: liệt kê sẽ tạo, sửa, hủy gì và ai có thể nhận thông báo, hỏi người dùng một lần cho cả lần chạy.
5. Chia case thành **nhóm 5–8 case** cùng vai trò, cùng màn hình; ưu tiên `Cao` chạy trước. Mỗi lần chỉ đọc nội dung các case của nhóm đang chạy.

## Từng case
1. Thao tác đúng `steps` như người dùng thật: bấm, gõ, chọn. Không gọi API hay chạy script để đi tắt.
2. Đối chiếu từng dòng `expected` với màn hình.
3. Che thông tin theo `mask_selectors`, chụp cỡ đầy đủ. Mỗi case một ảnh thể hiện kết quả; thêm ảnh khi một ảnh không đủ chứng minh mọi dòng `expected`. Kết quả chụp có ghi đường dẫn file ảnh (`source:`): chép file đó vào `evidence/<mã case>-<nn>.jpg`, giữ đúng đuôi. Chụp trong lô mà không thấy đường dẫn thì chụp riêng. Vẫn không có: ghi case là `blocked`, không ghi `pass`.
4. Kiểm tra ảnh đúng màn hình cần chứng minh ngay ở kết quả chụp; không mở lại file đã chép.
5. Ghi kết quả **ngay sau mỗi case**, chỉ thêm phần mới vào `result.yaml`. Case có tạo dữ liệu: ghi mã dữ liệu vừa tạo vào `note`.
   - `pass`: đúng mọi dòng mong đợi **và** có ảnh.
   - `fail`: sai một dòng trở lên, thử lại một lần vẫn sai. Case có tạo dữ liệu thì không thử lại trước khi kiểm tra dữ liệu đã được tạo chưa. Ghi lỗi kèm bước tái hiện.
   - `blocked`: thiếu tài khoản, dữ liệu, môi trường hỏng. Ghi lý do.
   - `not_run`: chưa làm. Ghi lý do.
6. Không sửa `expected` cho khớp với phần mềm. Thấy case viết sai: ghi `blocked`, nêu lý do, đề nghị sửa ở `qa-case`.

## Hết mỗi nhóm
Báo một dòng: số case đạt, không đạt, bị chặn, còn lại; rồi chạy nhóm tiếp. Không kể lại từng thao tác. Phiên đã dài thì đề nghị người dùng mở phiên mới tại cùng thư mục và nhắn `/qa-kit:qa-run chạy tiếp <run_id>`.

## Chạy tiếp
1. Đọc `result.yaml` của lần chạy dở. Case chưa có dòng kết quả là case chưa chạy. Dùng `cases.yaml` trong thư mục lần chạy đó.
2. Case có `writes: true` chưa có kết quả: tìm `data_prefix` trên màn hình trước, vì phiên cũ có thể đã tạo dữ liệu mà chưa kịp ghi.
3. Hỏi lại việc tạo dữ liệu cho các case còn lại; sự đồng ý ở phiên trước không tự áp dụng.

## Chạy lại sau khi sửa lỗi
Tạo lần chạy mới, chỉ chạy case lỗi, case bị chặn và case cùng luồng bị ảnh hưởng. Case khác ghi `not_run`, `note` nêu lần chạy gần nhất đã kiểm. Kết luận toàn bộ chức năng cần một lần chạy đủ; nói rõ điều này với người dùng.

## Kết thúc
1. Dọn dữ liệu test do chính lần chạy này tạo, theo mã đã ghi ở `note`. Không dọn được thì liệt kê mã ở `summary`.
2. Case chưa chạy thì ghi `not_run` kèm lý do. Tự soát theo mục 4 của `formats.md`.
3. **Dừng, đưa danh sách lỗi cho người dùng xác nhận** lỗi thật hay hiểu sai nghiệp vụ. Lỗi được xác nhận mới ghi `confirmed_by`.
