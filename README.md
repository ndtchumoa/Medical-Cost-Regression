# Medical Cost Regression

**Xây dựng và đánh giá mô hình hồi quy tuyến tính bội cho chi phí y tế cá nhân**

[Đọc báo cáo (PDF)](report/main.pdf) · [Đề cương](docs/proposal.md) · [Notebook phân tích](notebooks/) · [Phân công công việc](docs/work_plan.md)

Bài tập lớn Suy luận thống kê (MI3031). Trên 1.338 hồ sơ bảo hiểm mô phỏng, chi phí trung bình của nhóm hút thuốc cao hơn nhóm không hút thuốc **23.615,96 USD**. Khi so sánh ở cùng tuổi và BMI, chênh lệch ước lượng theo mô hình là **23.823,68 USD**.

## Tổng quan

| Chỉ tiêu | Phạm vi |
| --- | --- |
| Dữ liệu | [insurance.csv](data/insurance.csv) gồm 1.338 dòng và 7 biến |
| Biến phụ thuộc | Chi phí y tế ghi nhận qua bảo hiểm (`charges`, USD) |
| Nhóm so sánh | 274 hồ sơ hút thuốc và 1.064 hồ sơ không hút thuốc |
| Mô hình chính | Tuổi, BMI và tình trạng hút thuốc |
| Kiểm tra độ nhạy | Thêm số người phụ thuộc hoặc bỏ một bản ghi trùng trong hai phép thử riêng |
| Mức ý nghĩa | 5%, khoảng tin cậy 95% |

Nhóm kiểm tra mức chênh lệch giữa hai nhóm, ước lượng mối liên hệ của từng biến với chi phí và đánh giá các giả thiết hồi quy. Câu hỏi bổ sung là liệu việc đưa số người phụ thuộc vào mô hình có làm thay đổi đáng kể các hệ số ban đầu hay không.

## Quy trình phân tích

```mermaid
flowchart LR
    D["insurance.csv"] --> A["01 · Khám phá dữ liệu"]
    A --> B["02 · So sánh hai nhóm"]
    A --> C["03 · Hồi quy bội"]
    B --> E["Đối chiếu trước và sau hiệu chỉnh"]
    C --> E
    C --> F["04 · Kiểm tra độ nhạy"]
    E --> R["Báo cáo"]
    F --> R
```

Sơ đồ thể hiện mối liên hệ giữa các kết quả. Mỗi notebook đọc trực tiếp CSV gốc và có thể chạy độc lập.

| Notebook | Phụ trách | Nội dung đối chiếu |
| --- | --- | --- |
| [01 · Khám phá và tiền xử lý](notebooks/01_data_exploration.ipynb) | Nguyễn Đức Thành | Dữ liệu, phân phối và tương quan ở Chương 3–4 |
| [02 · Kiểm định hai kỳ vọng](notebooks/02_hypothesis_testing.ipynb) | Nguyễn Đức Thành | Kiểm định Z và khoảng tin cậy ở mục 4.4 |
| [03 · Hồi quy tuyến tính bội](notebooks/03_multiple_regression.ipynb) | Hồ Thị Trang Uyên | OLS, phần dư, ANOVA và kiểm định ở Chương 5 |
| [04 · Phân tích độ nhạy](notebooks/04_sensitivity_analysis.ipynb) | Hồ Thị Trang Uyên | Biến `children` ở mục 5.6 và dòng trùng ở Phụ lục A |

## Kết quả phân tích

![Phân phối chi phí và so sánh hai nhóm theo tình trạng hút thuốc](report/figures/groups.png)

| Mô hình | Số hồ sơ | Hệ số hút thuốc (USD) | R² | R² hiệu chỉnh |
| --- | ---: | ---: | ---: | ---: |
| Ba biến | 1.338 | 23.823,68 | 0,7475 | 0,7469 |
| Thêm `children` | 1.338 | 23.811,40 | 0,7497 | 0,7489 |
| Ba biến, bỏ dòng trùng | 1.337 | 23.822,18 | 0,7473 | 0,7467 |

Mô hình chính giải thích khoảng 74,75% biến thiên chi phí trong mẫu. Khi thêm `children`, R² hiệu chỉnh tăng 0,20 điểm phần trăm và hệ số hút thuốc giảm 12,28 USD.

![Đồ thị phần dư và phân vị chuẩn của mô hình chính](report/figures/diag.png)

Phần dư phân tán mạnh hơn ở nhóm hút thuốc. Có 16 hồ sơ nhận giá trị ước lượng âm. Vì vậy, cần thận trọng với sai số chuẩn cổ điển và việc ước lượng cho từng cá nhân. Kết quả trên dữ liệu mô phỏng chưa cho phép kết luận nhân quả.

## Cấu trúc thư mục

```text
Medical-Cost-Regression/
├── data/             Dữ liệu gốc
├── docs/             Đề cương, kế hoạch và bài giảng MI3031
├── notebooks/        Bốn notebook phân tích
├── src/              Hàm xử lý dữ liệu, thống kê và trực quan hóa
├── scripts/          Chạy lại toàn bộ notebook
├── tests/            Kiểm thử kết quả thống kê
├── report/           Mã LaTeX, chương trình tạo hình và PDF
├── demo/             Ứng dụng minh họa React và FastAPI
├── slide/            Bài thuyết trình Beamer và bản PDF
└── requirements.txt  Phiên bản thư viện Python
```

## Cài đặt và chạy

### Môi trường Python

Nhóm đã chạy thử với Python 3.14.5 trên Windows. Nếu đã có dự án, bỏ qua hai lệnh đầu và chạy các lệnh còn lại từ thư mục gốc.

```powershell
git clone https://github.com/ndtchumoa/Medical-Cost-Regression.git
cd Medical-Cost-Regression
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### Notebook và kiểm thử

Trong VS Code, cài tiện ích Python và Jupyter, chọn kernel `.venv` rồi dùng **Restart Kernel → Run All**. Để kiểm thử và chạy cả bốn notebook bằng các kernel riêng, dùng hai lệnh sau. Lệnh thứ hai lưu kết quả vào từng tệp sau khi chạy thành công.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe scripts/run_notebooks.py
```

### Báo cáo LaTeX

Các ô vẽ biểu đồ tự lưu PNG 300 dpi vào [report/figures](report/figures/) khi chạy. Chạy lại sẽ cập nhật ảnh cùng tên. Trong VS Code, hãy khởi động lại kernel nếu đang dùng phiên bản cũ của `src.visualization`.

| Notebook | Tệp ảnh |
| --- | --- |
| 01 | `sample_distributions.png`, `groups.png`, `links.png`, `corr.png` |
| 02 | `rejection.png`, `difference_interval.png` |
| 03 | `diag.png` |
| 04 | `diag_extended.png` |

Cần TeX Live có XeLaTeX, BibTeX và latexmk. [Chương trình tạo hình](report/analysis.py) chạy độc lập với notebook và ghi lại các biểu đồ trong `report/figures/`. Khi thay dữ liệu, đối chiếu và cập nhật thủ công các bảng LaTeX trước khi biên dịch.

```powershell
.\.venv\Scripts\python.exe report/analysis.py
Set-Location report
latexmk -xelatex -interaction=nonstopmode -halt-on-error main.tex
```

## Tài liệu dự án

- [Chạy demo, kiểm thử và kịch bản trình bày](demo/README.md)
- [Đề cương và câu hỏi nghiên cứu](docs/proposal.md)
- [Kế hoạch bàn giao và kiểm tra chéo](docs/work_plan.md)
- [Mã nguồn báo cáo](report/main.tex) và [tài liệu tham khảo](report/references.bib)
- Bài giảng MI3031 về [kiểm định giả thuyết](docs/references/mi3031-chap3.pdf) và [hồi quy, tương quan](docs/references/mi3031-chap4.pdf)

## Nguồn dữ liệu

[Medical Cost Personal Datasets trên Kaggle](https://www.kaggle.com/datasets/mirichoi0218/insurance/data) · [Mô tả bộ dữ liệu mô phỏng trong tài liệu gói liver, trang 30](https://cran.r-project.org/web/packages/liver/liver.pdf#page=30)
