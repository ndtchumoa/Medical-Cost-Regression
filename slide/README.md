# Slide thuyết trình MI3031

[Xem slide PDF](slide.pdf) · [Mở tệp Beamer chính](slide.tex) · [Đọc báo cáo](../report/report.pdf)

## Biên dịch

Chạy trong PowerShell từ thư mục gốc của kho với pdfLaTeX và `latexmk`.

```powershell
Push-Location slide
latexmk -pdf -interaction=nonstopmode -halt-on-error slide.tex
Pop-Location
```

Mở `slide/slide.pdf` để kiểm tra dấu tiếng Việt, thanh điều hướng và khoảng cách giữa nội dung với chân trang.

## Chỉnh sửa theo phần

[slide.tex](slide.tex) chứa trang bìa, mục lục, tài liệu tham khảo và thứ tự các phần. Mẫu HUST dùng [beamerthemeHUST.sty](beamerthemeHUST.sty) và ảnh nền trong [images/](images/).

| Phần | Tệp |
|---|---|
| Câu hỏi nghiên cứu | [01_intro.tex](01_intro.tex) |
| Dữ liệu và phân tích khám phá | [02_data.tex](02_data.tex) |
| Kiểm định hai kỳ vọng | [03_test.tex](03_test.tex) |
| Hồi quy và phần dư | [04_regression.tex](04_regression.tex) |
| Phân tích độ nhạy | [05_sensitivity.tex](05_sensitivity.tex) |
| Thảo luận và kết luận | [06_conclusion.tex](06_conclusion.tex) |

## Cập nhật biểu đồ

Slide dùng bản sao của ba ảnh trong [report/figures/](../report/figures/). Sau khi [tạo lại biểu đồ](../report/README.md), chạy các lệnh sau từ thư mục gốc để ghi đè ba bản sao rồi biên dịch lại slide.

```powershell
Copy-Item report/figures/groups.png slide/groups.png
Copy-Item report/figures/links.png slide/links.png
Copy-Item report/figures/diag.png slide/diag.png
```
