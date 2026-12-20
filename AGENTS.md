## Đồng bộ báo cáo MI3031

Khi chỉnh sửa báo cáo, cập nhật cả thư mục report/ trên máy và report/ tại https://www.overleaf.com/project/6acf038c01b0ac91f3470c63 trong cùng lượt. Đối chiếu trước khi sửa để giữ thay đổi của cộng tác viên. Nếu có xung đột nội dung chưa thể giải quyết, báo rõ cho người dùng.
Đồng bộ các tệp nguồn .tex, references.bib, analysis.py và hình ảnh liên quan. Không tải thêm tệp biên dịch. Kiểm tra bằng XeLaTeX trên máy và Recompile trên Overleaf. Nếu không truy cập được, báo rõ tệp chưa đồng bộ.

## Đồng bộ slide MI3031

Khi sửa slide, cập nhật `slide/` trên máy và thư mục gốc của https://www.overleaf.com/project/6b282b46323f9be3db4dcfd2 trong cùng lượt. Dự án https://www.overleaf.com/project/693cf97ddbc5fbc7e4938c2f chỉ dùng để tham khảo, làm template. Đối chiếu trước khi sửa, giữ thay đổi của cộng tác viên và ưu tiên sửa trực tiếp mã nguồn hiện có.

Đồng bộ các tệp .tex, .sty và PNG được sử dụng. Khi thay đổi hình trong báo cáo, kiểm tra các bản sao dùng trong slide. Không tải PDF hoặc tệp biên dịch lên Overleaf. Chạy pdfLaTeX trên máy, chọn `main.tex` trên Overleaf rồi Recompile và kiểm tra PDF. Nếu mất kết nối, nêu rõ phần chưa đồng bộ.

## Dàn trang và kiểm tra PDF

Hạn chế ngắt trang thủ công giữa các mục. Kiểm tra khoảng trống và tiêu đề bị tách khỏi nội dung sau khi biên dịch. Trên Overleaf, mở và chọn tab `report/main.tex` trước khi bấm Recompile, sau đó kiểm tra bản PDF mới.

## Quy ước commit

Luôn viết thông điệp commit theo định dạng Conventional Commits.

```text
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Nếu có scope, đặt trong ngoặc tròn, ví dụ `docs(report): update research questions`. Bỏ các phần tùy chọn khi không cần và ngăn cách các phần bằng một dòng trống.
