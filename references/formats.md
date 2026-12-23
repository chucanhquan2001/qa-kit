# Định dạng dữ liệu

Chuỗi có dấu `,`, `:` hoặc `#` phải đặt trong ngoặc kép. Ngày viết `DD/MM/YYYY`.

## 1. `qa/project.yaml`
```yaml
name: Tên dự án
base_url: https://...
allowed_hosts: [ten-mien-test, ten-mien-dang-nhap]
roles:                      # không ghi mật khẩu
  - { id: nhan_vien, name: Nhân viên, note: Dùng tài khoản nào, ai giữ }
knowledge: [đường dẫn tài liệu nghiệp vụ]
data_prefix: "[QATEST]"
forbidden_actions: [thao tác không được làm]
mask_selectors: [CSS selector vùng cần che khi chụp]
document:
  company: Tên công ty
  department: Tên bộ phận
  code_prefix: ERP          # đứng đầu mã tài liệu
  color: "1F4E79"
  font: Times New Roman
  logo: ""                  # PNG/JPG, tính từ thư mục qa/
```

## 2. `qa/cases/<chức-năng>.yaml`
```yaml
feature: ma-chuc-nang
title: Tên chức năng
version: "1.0"
updated_at: 01/01/2026
status: draft               # draft | approved (approved cần approved_by, approved_at)
scope: [Phần được kiểm thử]
out_of_scope: [Phần không kiểm thử]
open_questions:
  - { id: Q1, question: "...", assumption: "Tạm hiểu...", cases: [ABC-05] }
cases:
  - id: ABC-01              # không đổi, không dùng lại
    group: Luồng chính
    title: Tạo đơn hợp lệ
    priority: Cao           # Cao | Trung bình | Thấp
    source: Tài liệu X, mục 2
    role: nhan_vien
    writes: true            # có tạo, sửa, xóa dữ liệu
    preconditions: [...]
    steps: [...]
    expected: [...]
```

## 3. `qa/runs/<lần chạy>/result.yaml`
```yaml
run_id: 2026-01-01-01
case_version: "1.0"         # đúng version của bộ test case lúc chạy
date: 01/01/2026
environment: Staging
url: https://...
browser: Chrome 140
build: Phiên bản hoặc commit
tester: Họ tên người phụ trách (Claude hỗ trợ thao tác)
roles: [Nhân viên]
summary: [Nhận xét ngắn]
limitations: [Điều chưa kiểm được]
results:
  - case: ABC-01
    status: pass            # pass | fail | blocked | not_run
    note: ""                # bắt buộc với blocked, not_run
    defects: [LOI-01]       # bắt buộc với fail
    evidence:               # bắt buộc với pass
      - { file: evidence/ABC-01-01.png, caption: Đơn xuất hiện trong danh sách }
defects:
  - id: LOI-01
    case: ABC-01
    title: "..."
    severity: Cao           # Nghiêm trọng | Cao | Trung bình | Thấp
    steps: [...]
    expected: "..."
    actual: "..."
    evidence: []
    confirmed_by: ""        # chỉ điền khi người dùng xác nhận
```
