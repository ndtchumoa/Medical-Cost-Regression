# Notebook phân tích

Mỗi notebook đọc [dữ liệu gốc](../data/README.md) và có thể chạy độc lập. Để theo dõi toàn bộ phân tích, đọc theo thứ tự sau.

1. [Khám phá dữ liệu](01_data_exploration.ipynb) — Kiểm tra mẫu, phân phối chi phí và mối liên hệ với tuổi, BMI, tình trạng hút thuốc.
2. [Kiểm định hai kỳ vọng](02_hypothesis_testing.ipynb) — Ước lượng và kiểm định chênh lệch chi phí trung bình giữa hai nhóm.
3. [Hồi quy tuyến tính bội](03_multiple_regression.ipynb) — Ước lượng chênh lệch sau khi hiệu chỉnh theo tuổi và BMI, kiểm tra phần dư.
4. [Phân tích độ nhạy](04_sensitivity_analysis.ipynb) — Xem kết quả thay đổi thế nào khi thêm số người phụ thuộc hoặc bỏ một dòng trùng.

## Chuẩn bị môi trường

Chạy trong PowerShell từ thư mục gốc của kho. Bỏ qua lệnh đầu nếu đã có môi trường `.venv` dùng Python 3.14.

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

## Chạy lại kết quả

Trong VS Code, mở tệp cần xem, chọn kernel Python của `.venv` rồi chọn **Run All**. Để cập nhật cả bốn notebook, chạy từ thư mục gốc.

```powershell
.\.venv\Scripts\python.exe scripts/run_notebooks.py
```

[Script](../scripts/run_notebooks.py) yêu cầu đúng bốn tệp khớp với `0*.ipynb`. Mỗi tệp chạy trong một kernel riêng và được ghi lại ngay khi chạy thành công. Nếu một tệp lỗi, các tệp trước đó có thể đã được cập nhật. Kiểm tra thay đổi bằng `git status --short`.
