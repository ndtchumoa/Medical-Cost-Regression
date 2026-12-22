## Cộng tác báo cáo và slide MI3031 qua Git

Thành và Uyên cùng làm việc trên kho Git của dự án. Chỉnh sửa trực tiếp trong `report/` và `slide/`. Không cần truy cập, đồng bộ hay biên dịch trên Overleaf.

Trước khi sửa, kiểm tra trạng thái Git và đối chiếu các thay đổi liên quan để giữ phần việc của cả hai thành viên. Nếu có xung đột nội dung chưa thể giải quyết, báo rõ tệp và phần cần thống nhất.

- Báo cáo dùng `report/report.tex` và XeLaTeX. Kiểm tra các tệp nguồn, `references.bib`, `analysis.py` và hình ảnh liên quan khi có thay đổi.
- Slide dùng `slide/slide.tex` và pdfLaTeX. Giữ mẫu HUST trong kho, kiểm tra các tệp `.tex`, `.sty` và ảnh PNG đang dùng. Khi hình trong báo cáo thay đổi, kiểm tra các bản sao dùng trong slide.

## Dàn trang và kiểm tra PDF

Biên dịch trên máy và kiểm tra bản PDF của phần đã chỉnh sửa. Hạn chế ngắt trang thủ công giữa các mục. Kiểm tra khoảng trắng, tiêu đề bị tách khỏi nội dung và phần chữ hoặc hình bị tràn trang.

## Quy ước commit

Luôn viết thông điệp commit theo định dạng Conventional Commits.

```text
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Nếu có scope, đặt trong ngoặc tròn, ví dụ `docs(report): update research questions`. Bỏ các phần tùy chọn khi không cần và ngăn cách các phần bằng một dòng trống.
