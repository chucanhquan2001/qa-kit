# Chuẩn viết tài liệu nghiệp vụ 5 phần

Theo hướng dẫn viết tài liệu quy trình của bộ phận Chuyển đổi số. AI tra cứu tài liệu theo từng đoạn nhỏ, nên mỗi đoạn phải tự đủ nghĩa.

## 5 phần
| Phần | Trả lời câu hỏi | Bắt buộc có |
|---|---|---|
| Require | Ai được làm? Cần gì? | Đối tượng, điều kiện, hạn thực hiện, thông tin cần nhập |
| Flow | Gửi xong ai duyệt? Khi nào có kết quả? | Các bước, người duyệt từng cấp, trạng thái |
| Rule hệ thống | Vì sao không được? Đã duyệt mà sao vẫn...? | "Kết quả sau khi duyệt" và "Khi kết quả không như mong đợi" |
| Thao tác từng bước | Bấm ở đâu? | Các bước trên web và app, nếu có cả hai |
| Giải thích từ ngữ | X là gì? | Trạng thái, tên lịch, từ viết tắt |

Chức năng không có bước duyệt: vẫn giữ mục "Kết quả sau khi duyệt", ghi kết quả sau khi thực hiện.

## Quy tắc viết
1. Mọi tiêu đề từ cấp 2 mở đầu bằng tên chủ đề: `## Đơn làm online — Flow`.
2. Đầu bài có dòng `Tên gọi khác:` gồm các cách nhân viên hay gọi.
3. Tách theo đối tượng bằng nhãn cố định của dự án. Giống nhau cho mọi người thì ghi `Áp dụng cho tất cả`.
4. Viết triệu chứng như câu nhân viên hay hỏi, lấy từ log chat và ticket thật.
5. Mỗi dòng một ý, đủ điều kiện. Không viết "thường", "có thể", "tùy trường hợp" mà không nói rõ.
6. Giữ nguyên tên menu, nút, trạng thái như trên hệ thống.
7. Chưa chắc thì ghi `[CẦN XÁC NHẬN: câu hỏi cụ thể]` ngay tại chỗ, không đoán. Script không cho duyệt khi còn dấu này.
8. Cuối bài có `Bộ phận phụ trách:` và `Người xác nhận logic hệ thống:`.

## Hỏi đội phát triển trước khi viết Rule hệ thống
- Duyệt cấp cuối thì dữ liệu nào thay đổi? Có hiệu lực ngay hay chạy ngầm?
- Web và app có đọc cùng nguồn không? App có lưu bộ nhớ đệm không?
- Mỗi đối tượng, mỗi loại lịch xử lý khác nhau thế nào?
- Chưa có ca, nhiều ca, đổi ca sau khi duyệt, đã chốt công, trùng ngày lễ hoặc đơn khác thì sao?
- Hủy một phần thì sao?
- Người dùng tự kiểm tra được gì? Ai xử lý phần còn lại, qua kênh nào?
