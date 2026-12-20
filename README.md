# MI3031 · Nhóm 10

**Xây dựng và đánh giá mô hình hồi quy tuyến tính bội cho chi phí y tế cá nhân**

[Báo cáo PDF](report/main.pdf) · [Đề cương và nguồn dữ liệu](docs/proposal.md) · [Phân công và các mốc bàn giao](docs/work_plan.md)

Mô hình chính sử dụng tuổi, BMI và tình trạng hút thuốc trên 1.338 hồ sơ mô phỏng. Mục 5.6 kiểm tra độ nhạy khi thêm số người phụ thuộc. Phụ lục A kiểm tra riêng ảnh hưởng của một dòng trùng.

## Tái lập trên Windows

Chạy từ thư mục gốc với Python 3 và TeX Live có XeLaTeX, BibTeX và latexmk.

```powershell
py -m pip install numpy pandas scipy matplotlib
py report/analysis.py
Set-Location report
latexmk -xelatex -interaction=nonstopmode -halt-on-error main.tex
```

Chương trình đọc [insurance.csv](data/insurance.csv), in kết quả và tạo lại biểu đồ trong `report/figures/`. Các bảng LaTeX được cập nhật thủ công. Khi thay dữ liệu, đối chiếu các bảng với kết quả chạy trước khi biên dịch.

## Việc còn lại trước khi nộp

- Xác nhận tên giảng viên trong [main.tex](report/main.tex) và đóng góp thực tế ở Phụ lục E.
- Hoàn thiện notebook, demo và slide theo [kế hoạch](docs/work_plan.md).
- Kiểm tra bản PDF sau lần biên dịch cuối trên Overleaf.
