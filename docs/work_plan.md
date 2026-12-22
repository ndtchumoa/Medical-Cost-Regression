# Kế hoạch phân công dự án MI3031 · Nhóm 10

**Nguyễn Đức Thành (202419099)** điều phối, phụ trách notebook 01–02 và tích hợp kỹ thuật. **Hồ Thị Trang Uyên (202419118)** phụ trách notebook 03–04, thiết kế slide và trình bày kết quả. Đây là kế hoạch dự kiến. Người còn lại kiểm tra chéo từng sản phẩm trước khi đánh dấu hoàn thành.

[Đề cương](proposal.md) · [Dữ liệu](../data/insurance.csv) · [Mã phân tích](../report/analysis.py) · [Báo cáo](../report/report.tex) · [Slide](../slide/slide.tex)

Thành và Uyên cùng chỉnh sửa báo cáo và slide qua Git. Mỗi người kiểm tra thay đổi của người còn lại trước khi ghép bài và biên dịch phần mình sửa trên máy.

| Hạng mục | Chủ trì | Sản phẩm cần làm | Cách kiểm tra |
|---|---|---|---|
| Phạm vi | Thành | Thống nhất 4 câu hỏi chính và 1 câu hỏi bổ sung. | Đối chiếu đề cương với mục 1.3 và 6.2. |
| Dữ liệu | Thành | Lưu nguồn, mô tả 7 biến, kiểm tra thiếu và trùng. | Xác nhận 1.338 hồ sơ, 274 hút thuốc, 1.064 không hút thuốc. Giữ tệp gốc. |
| Khám phá | Thành | Lập bảng mô tả và vẽ biểu đồ phân phối, phân tán, tương quan. | Đối chiếu đơn vị, nhãn, nhóm và chú thích với Chương 4. |
| Kiểm định | Thành | Tính kiểm định Z, khoảng tin cậy và diễn giải câu 1. | Tính lại chênh lệch 23.615,96 USD theo chiều hút thuốc trừ không hút thuốc. |
| Hồi quy | Uyên | Lập trình OLS, kiểm tra phần dư, ANOVA, kiểm định F và t. | Đối chiếu hệ số, bậc tự do và R² với Chương 5 và Phụ lục B. |
| Độ nhạy | Uyên | Thêm children trên cùng mẫu và chạy riêng mô hình ba biến sau khi bỏ dòng trùng. | Tách rõ hai phép kiểm tra, xác nhận thay đổi 12,28 USD và 1,50 USD. |
| Notebook | Cả hai | Thành thực hiện 01–02, Uyên thực hiện 03–04. Mỗi người chạy lại hai notebook của người kia. | Khởi động lại môi trường và chạy từ đầu, đối chiếu bảng và hình với PDF. |
| Demo | Thành | Phát triển API và năm trang phân tích, tích hợp mô phỏng lấy mẫu và hồi quy 3D. | Thử tuổi 40, BMI 30, kiểm tra chênh lệch 23.823,68 USD trước làm tròn và cảnh báo ngoài miền dữ liệu. |
| Lý thuyết và nguồn | Uyên | Viết Chương 2–4, Phụ lục C và quản lý tài liệu tham khảo. | Đối chiếu ký hiệu, số trang bài giảng MI3031 và nguồn dữ liệu. |
| Tổng hợp báo cáo | Thành | Viết Chương 1, 5 và Phụ lục A, B. Tích hợp các phần của báo cáo qua Git. | Kiểm tra bản PDF, mục lục, hình, bảng và trích dẫn sau khi biên dịch bằng XeLaTeX. |
| Kết luận | Uyên | Soạn Chương 6 và Phụ lục E. Cùng Thành rà soát lời mở đầu. | Đối chiếu đủ 5 câu trả lời và xác nhận đóng góp thực tế của từng người. |
| Tái lập | Thành | Quản lý phiên bản mã, hướng dẫn chạy và Phụ lục D. | Uyên thử chạy từ bản sao sạch và ghi lại lỗi hoặc khác biệt. |
| Slide | Uyên | Thiết kế slide và trình bày bối cảnh, dữ liệu, kiểm định hai nhóm. | Thành đối chiếu các số liệu trên slide với PDF. |
| Bảo vệ | Thành | Trình bày hồi quy, độ nhạy, demo và giới hạn. Chuẩn bị ảnh demo dự phòng. | Cả hai tập trình bày trong 10–15 phút và đổi vai hỏi đáp. |
| Bàn giao | Thành | Đóng gói mã, hướng dẫn, báo cáo, slide và sản phẩm đã hoàn thành. | Uyên mở thử từng tệp, kiểm tra liên kết và xác nhận phiên bản cuối cùng trước khi nộp. |

## Các mốc bàn giao

- [ ] **Chốt dữ liệu.** Thành bàn giao quy ước biến, thứ tự hồ sơ và bảng mô tả cho Uyên trước khi chạy hồi quy.
- [ ] **Chốt kết quả.** Uyên bàn giao các phép tính và hình phần dư cho Thành. Cả hai đối chiếu câu 1 ở Chương 4, câu 2–4 và câu bổ sung ở Chương 5.
- [ ] **Kiểm tra sản phẩm.** Hai thành viên chạy chéo notebook trong `notebooks/`. Thành chạy demo trong `demo/`. Cả hai đối chiếu số liệu dùng trong `report/` và `slide/`.
- [ ] **Tổng duyệt.** Uyên trình bày 4–5 phút, Thành trình bày và demo 5–7 phút, cả hai dành 1–2 phút kết luận. Chuẩn bị trả lời về tính độc lập, phương sai thay đổi và lý do giữ mô hình ba biến.
- [ ] **Chốt bản nộp.** Hai thành viên xác nhận sản phẩm thực tế, cập nhật Phụ lục E và lưu phiên bản đã kiểm tra.

Các ô đánh dấu theo dõi việc kiểm tra chéo. Bốn notebook đã chạy thành công. Demo có năm trang, đã kiểm thử API và giao diện trên Chrome. Báo cáo đã có bản PDF. Slide đã có bản nháp để đối chiếu số liệu và tổng duyệt.

## Bàn giao notebook

Dùng [hướng dẫn cài đặt và chạy](../README.md) từ thư mục gốc. Mỗi người chạy lại notebook của mình bằng kernel mới, rà soát diễn giải và báo lại chênh lệch theo tên notebook, số ô và kết quả thực tế.

- **Thành** phụ trách [01](../notebooks/01_data_exploration.ipynb) và [02](../notebooks/02_hypothesis_testing.ipynb). Giữ đủ 1.338 hồ sơ. Kiểm tra cặp 196 và 582, 139 khoản chi vượt ngưỡng IQR, chiều hút thuốc trừ không hút thuốc và khoảng tin cậy 95% từ 22.202,72 đến 25.029,21 USD.
- **Uyên** phụ trách [03](../notebooks/03_multiple_regression.ipynb) và [04](../notebooks/04_sensitivity_analysis.ipynb). Đối chiếu 72 phần dư lớn, 16 ước lượng âm, mức thay đổi sau hiệu chỉnh 207,72 USD và hai phép kiểm tra độ nhạy.
- **Kiểm tra chéo** Uyên đối chiếu 01–02 với Chương 3–4 trước khi làm slide. Thành kiểm tra 03–04 với Chương 5 và các phụ lục trước khi ghép vào demo.
