# Medical Cost Regression

**Xây dựng và đánh giá mô hình hồi quy tuyến tính bội cho chi phí y tế cá nhân**

[Mở demo trực tuyến](https://ndtchumoa.github.io/Medical-Cost-Regression/) · [Chạy trên máy](#cài-đặt-và-chạy) · [Notebook phân tích](#notebook-phân-tích) · [Kết quả](#kết-quả-phân-tích) · [Đề cương](docs/proposal.md)

Dự án sử dụng hồi quy tuyến tính bội để so sánh chi phí y tế giữa người hút thuốc và người không hút thuốc sau khi tính đến tuổi và chỉ số khối cơ thể (BMI).

Trên **1.338 hồ sơ bảo hiểm mô phỏng**, nhóm hút thuốc có chi phí trung bình cao hơn **23.615,96 USD**. Sau khi hiệu chỉnh theo tuổi và BMI, chênh lệch ước lượng tăng **207,72 USD**, lên **23.823,68 USD**.

[![Trang Tổng quan với phân phối chi phí và mức chi trung bình theo tình trạng hút thuốc](docs/images/overview.png)](https://ndtchumoa.github.io/Medical-Cost-Regression/)

## Chức năng

| Trang | Nội dung |
| --- | --- |
| Tổng quan | So sánh trung bình và trung vị. Xem từng bước hiệu chỉnh theo tuổi và BMI trên biểu đồ waterfall. |
| Khám phá dữ liệu | Lọc theo tình trạng hút thuốc, xem chi phí theo tuổi hoặc BMI và tra cứu từng hồ sơ. |
| Kiểm định giả thuyết | Đổi mức ý nghĩa, mô phỏng lấy mẫu có hoàn lại và quan sát độ rộng khoảng tin cậy khi thay đổi cỡ mẫu. |
| Hồi quy tuyến tính bội | So sánh hai hồ sơ, xoay hai mặt phẳng hồi quy 3D, thêm biến `children` và kiểm tra phần dư. |
| Phân tích độ nhạy | So sánh mô hình chính với hai phương án riêng biệt khi thêm biến hoặc bỏ dòng trùng. |

Ứng dụng hỗ trợ tra cứu công thức, xuất biểu đồ PNG và số liệu CSV, giao diện tối và chế độ thuyết trình.

## Kết quả phân tích

Mẫu gồm 274 hồ sơ hút thuốc và 1.064 hồ sơ không hút thuốc. Khoảng tin cậy 95% cho chênh lệch trung bình trước hiệu chỉnh là **22.202,72–25.029,21 USD**.

| Mô hình | Số hồ sơ | Hệ số hút thuốc (USD) | R² | R² hiệu chỉnh |
| --- | ---: | ---: | ---: | ---: |
| Tuổi, BMI và tình trạng hút thuốc | 1.338 | 23.823,68 | 0,7475 | 0,7469 |
| Thêm số người phụ thuộc | 1.338 | 23.811,40 | 0,7497 | 0,7489 |
| Ba biến, bỏ một dòng trùng | 1.337 | 23.822,18 | 0,7473 | 0,7467 |

Mô hình chính giải thích khoảng 74,75% biến thiên chi phí trong mẫu. Khi thêm `children`, R² hiệu chỉnh tăng 0,20 điểm phần trăm và hệ số hút thuốc giảm 12,28 USD. Nhóm giữ mô hình ba biến để trả lời câu hỏi ban đầu.

Phần dư phân tán rộng hơn ở nhóm hút thuốc nên cần thận trọng khi diễn giải các kiểm định dựa trên giả thiết phương sai không đổi. Dữ liệu mô phỏng chỉ cho phép mô tả mối liên hệ trong mẫu, chưa đủ để kết luận về quan hệ nhân quả.

## Cài đặt và chạy

Môi trường đã kiểm thử trên Windows với Python 3.14 và Node.js 24. Chạy trong PowerShell.

```powershell
git clone https://github.com/ndtchumoa/Medical-Cost-Regression.git
Set-Location Medical-Cost-Regression
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r demo/backend/requirements.txt
npm.cmd --prefix demo/frontend ci
npm.cmd --prefix demo/frontend run build
.\.venv\Scripts\python.exe -m demo
```

Mở [127.0.0.1:8080](http://127.0.0.1:8080/). Sau lần cài đặt và build đầu tiên, chỉ cần chạy lại lệnh cuối nếu giao diện chưa thay đổi. Nhấn `Ctrl+C` để dừng.

Xem [hướng dẫn demo](demo/README.md) để chạy riêng frontend và API, kiểm thử hoặc chuẩn bị thuyết trình.

## Notebook phân tích

Bốn notebook đọc trực tiếp [insurance.csv](data/insurance.csv) và dùng chung các hàm Python trong [src/](src/) với API. Mỗi notebook có thể chạy độc lập.

| Notebook | Nội dung | Phụ trách |
| --- | --- | --- |
| [01 · Khám phá và tiền xử lý](notebooks/01_data_exploration.ipynb) | Phân phối, tương quan, dữ liệu trùng và ngoại lệ | Nguyễn Đức Thành |
| [02 · Kiểm định hai kỳ vọng](notebooks/02_hypothesis_testing.ipynb) | Kiểm định Z hai phía và khoảng tin cậy | Nguyễn Đức Thành |
| [03 · Hồi quy tuyến tính bội](notebooks/03_multiple_regression.ipynb) | Ước lượng OLS, ANOVA, kiểm định F, t và phân tích phần dư | Hồ Thị Trang Uyên |
| [04 · Phân tích độ nhạy](notebooks/04_sensitivity_analysis.ipynb) | Đánh giá thay đổi của các hệ số khi đổi tập biến hoặc tập quan sát | Hồ Thị Trang Uyên |

Nếu chỉ chạy notebook, tạo `.venv` như trên và cài [requirements.txt](requirements.txt) ở thư mục gốc. Trong VS Code, chọn kernel `.venv` và **Run All**. Để kiểm thử và chạy lại cả bốn notebook bằng các kernel riêng, dùng hai lệnh sau.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe scripts/run_notebooks.py
```

Lệnh thứ hai ghi lại kết quả vào các notebook và cập nhật biểu đồ trong [report/figures/](report/figures/).

## Tài liệu và mã nguồn

### Cấu trúc thư mục

| Thư mục | Nội dung |
|---|---|
| [data/](data/README.md) | Nguồn CSV, ý nghĩa 7 biến và cách xử lý dòng trùng |
| [notebooks/](notebooks/README.md) | Cài môi trường Python và chạy bốn notebook |
| [src/](src/README.md) | Hàm phân tích, ví dụ ước lượng và lệnh kiểm thử |
| [demo/](demo/README.md) | API FastAPI và giao diện React |
| [report/](report/README.md) | Tạo biểu đồ và biên dịch báo cáo bằng XeLaTeX |
| [slide/](slide/README.md) | Cập nhật hình và biên dịch slide bằng pdfLaTeX |
| [scripts/](scripts/) | Chạy lại notebook |
| [tests/](tests/) | Kiểm thử các phép tính thống kê |
| [docs/](docs/) | Đề cương và kế hoạch làm việc |

### Tài liệu và dữ liệu

- [Phân công công việc](docs/work_plan.md) · [Báo cáo PDF](report/report.pdf) · [Slide PDF](slide/slide.pdf)
- [Medical Cost Personal Datasets trên Kaggle](https://www.kaggle.com/datasets/mirichoi0218/insurance/data) · [Mô tả dữ liệu mô phỏng trong tài liệu gói liver](https://cran.r-project.org/web/packages/liver/liver.pdf#page=30)
