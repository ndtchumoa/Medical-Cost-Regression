# Báo cáo MI3031

[Đọc báo cáo PDF](report.pdf) · [Mở tệp LaTeX chính](report.tex) · [Xem slide](../slide/slide.pdf)

## Biên dịch

Dùng XeLaTeX và BibTeX. Chạy trong PowerShell từ thư mục gốc của kho với TeX Live có `latexmk`.

```powershell
Push-Location report
latexmk -xelatex -interaction=nonstopmode -halt-on-error report.tex
Pop-Location
```

Lệnh tạo `report/report.pdf` từ mã nguồn và hình có sẵn. Kiểm tra mục lục, tham chiếu, số thứ tự hình và bảng sau khi biên dịch.

## Chỉnh sửa nội dung

- [frontmatter/](frontmatter/) chứa bìa, lời mở đầu và danh mục viết tắt.
- [chapters/](chapters/) chứa sáu chương. [appendices/](appendices/) chứa phép tính chi tiết, hướng dẫn tái lập và phân công.
- [references.bib](references.bib) lưu tài liệu tham khảo. [report.tex](report.tex) quy định thứ tự các phần và định dạng chung.

## Tính lại kết quả và biểu đồ

Sau khi [chuẩn bị môi trường Python](../notebooks/README.md), chạy từ thư mục gốc.

```powershell
.\.venv\Scripts\python.exe report/analysis.py
```

[analysis.py](analysis.py) in kết quả thống kê và ghi lại các biểu đồ trong [figures/](figures/). Đối chiếu các con số trong văn bản và bảng LaTeX với kết quả mới. Nếu hình dùng chung thay đổi, [cập nhật bản sao trong slide](../slide/README.md) rồi biên dịch lại hai tài liệu.
