# Đề cương bài tập lớn Suy luận thống kê

**Học phần MI3031 · Mã lớp học 174387 · Nhóm 10**

## 1. Tên đề tài và câu hỏi nghiên cứu

**Xây dựng và đánh giá mô hình hồi quy tuyến tính bội cho chi phí y tế cá nhân**

Bốn câu hỏi chính tập trung vào mô hình ba biến. Câu hỏi bổ sung dùng mô hình bốn biến để đánh giá độ nhạy. Chương 1 và mục 6.2 lần lượt đặt và trả lời các câu hỏi theo cùng thứ tự.

| Câu hỏi | Nội dung | Mục phân tích trong báo cáo |
|---|---|---|
| 1 | Chi phí y tế trung bình giữa nhóm hút thuốc và nhóm không hút thuốc chênh lệch bao nhiêu? Khác biệt có ý nghĩa thống kê ở mức 5% hay không? | 4.4 |
| 2 | Tuổi, BMI và tình trạng hút thuốc liên hệ như thế nào với chi phí y tế khi giữ cố định các biến còn lại? | 5.2 và 5.4 |
| 3 | Mô hình ba biến giải thích được bao nhiêu biến thiên chi phí trong mẫu? Dữ liệu và phần dư cho phép đánh giá các giả thiết hồi quy đến đâu? | 5.3 đến 5.5 |
| 4 | Chênh lệch chi phí giữa hai nhóm thay đổi bao nhiêu sau khi hiệu chỉnh theo tuổi và BMI? | 5.7 |
| Bổ sung | Khi bổ sung số người phụ thuộc, mức độ phù hợp và các hệ số của ba biến ban đầu thay đổi bao nhiêu? | 5.6 |

## 2. Dữ liệu nghiên cứu

Bộ [`insurance.csv`](../data/insurance.csv) gồm 1.338 hồ sơ mô phỏng về người được bảo hiểm. Kiểm tra kiểu dữ liệu, giá trị thiếu và dòng trùng trước khi chốt cỡ mẫu phân tích. Ghi lại cách xử lý các dòng trùng vì dữ liệu không có mã định danh hồ sơ.

| Biến | Loại | Vai trò |
|---|---|---|
| `charges` | Định lượng | Chi phí y tế ghi nhận qua bảo hiểm, biến phụ thuộc |
| `age` | Định lượng | Tuổi, biến giải thích |
| `bmi` | Định lượng | Chỉ số khối cơ thể, biến giải thích |
| `children` | Định lượng rời rạc | Số con hoặc người phụ thuộc được bảo hiểm, biến bổ sung trong mục 5.6 của báo cáo |
| `smoker` | Định tính nhị phân | Tình trạng hút thuốc, mã hóa `yes = 1`, `no = 0` |
| `sex`, `region` | Định tính | Mô tả đặc điểm của bộ dữ liệu |

[Nguồn Kaggle](https://www.kaggle.com/datasets/mirichoi0218/insurance/data) · [Mô tả dữ liệu mô phỏng](https://cran.r-project.org/web/packages/liver/liver.pdf#page=30)

## 3. So sánh hai nhóm theo Chương 3 của bài giảng MI3031

1. Quy ước nhóm 1 là hút thuốc và nhóm 2 là không hút thuốc. Lập bảng cỡ mẫu, trung bình, trung vị và độ lệch chuẩn của `charges` theo nhóm.
2. Đặt giả thuyết không rằng hiệu hai kỳ vọng bằng 0 và đối thuyết hai phía. Chọn mức ý nghĩa 5%. Dùng kiểm định xấp xỉ chuẩn cho hai mẫu lớn theo mục 3.3.2 khi thỏa điều kiện áp dụng. Ghi rõ giới hạn khi giả thiết độc lập của mẫu chưa được xác minh từ nguồn.
3. Trình bày chênh lệch trung bình mẫu, khoảng tin cậy 95%, thống kê kiểm định và giá trị p.

[Slide Chương 3, mục 3.3.2, trang 119–122](references/mi3031-chap3.pdf#page=119)

## 4. Hồi quy tuyến tính bội theo Chương 4 của bài giảng MI3031

1. **Xây dựng mô hình.** Mô hình chính là $Y_i=\beta_0+\beta_1 x_{i1}+\beta_2 x_{i2}+\beta_3 x_{i3}+\varepsilon_i$, trong đó $Y_i$ là chi phí y tế (USD), còn $x_{i1}, x_{i2}, x_{i3}$ lần lượt là tuổi, BMI và chỉ báo hút thuốc. Đặt **Giả thiết 2 ngay sau phương trình và phần giải thích biến**, gồm mẫu ngẫu nhiên, kỳ vọng có điều kiện của sai số bằng không, phương sai sai số không đổi và các sai số không tương quan có điều kiện, cùng tính khả nghịch của ma trận tích chéo. Tài liệu nguồn chưa mô tả đủ cơ chế sinh hồ sơ để xác minh điều kiện mẫu ngẫu nhiên.
2. **Ước lượng bằng bình phương nhỏ nhất.** Kiểm tra ma trận thiết kế có hạng cột bằng 4 (kể cả cột hệ số chặn). Trình bày phương trình ước lượng và tính minh họa giá trị khớp cùng phần dư cho một hồ sơ.
3. **Phân tích phần dư.** Sau khi khớp mô hình, dùng đồ thị phần dư để nhận xét dấu hiệu về kỳ vọng có điều kiện và phương sai sai số. Nêu rõ mức độ kiểm chứng và kết luận chưa đủ cơ sở xác nhận toàn bộ Giả thiết 2.
4. **Kiểm định và khoảng tin cậy.** Trình bày kiểm định F toàn mô hình, kiểm định t từng hệ số, khoảng tin cậy 95%, hệ số xác định và hệ số xác định hiệu chỉnh. Diễn giải kết quả cổ điển kèm giới hạn từ phần phân tích phần dư.
5. **Thảo luận.** Đặt chênh lệch trung bình thô cạnh hệ số `smoker`, cùng chiều hút thuốc trừ không hút thuốc. Giải thích chênh lệch sau hiệu chỉnh trong phạm vi mô hình và dữ liệu mô phỏng.

6. **Mở rộng mô hình ở mục 5.6.** Giữ nguyên $x_{i3}$ là chỉ báo hút thuốc, thêm $x_{i4}$ là số người phụ thuộc. Kiểm định biên hai phía $H_0:\beta_4=0$ ở mức 5%. So sánh các hệ số chung, SSE, $R^2$ và $R^2_{\mathrm{adj}}$ trên cùng mẫu. Giữ mô hình ba biến theo phạm vi nghiên cứu, dùng mô hình bốn biến để đánh giá độ nhạy.
7. **Kiểm tra dữ liệu.** Nhận diện các hồ sơ có $|e_i/s|>2$ ở mục 5.3 và giữ lại khi chưa có bằng chứng sai dữ liệu. Phụ lục A chỉ kiểm tra việc bỏ một dòng trùng.

**Bài giảng MI3031, Chương 4, mục 4.3**

- [Phương pháp ma trận và diễn giải kết quả, trang 163–173](references/mi3031-chap4.pdf#page=163)
- [Ước lượng phương sai và tính chất của ước lượng, trang 174–180](references/mi3031-chap4.pdf#page=174)
- [Kiểm định ý nghĩa của hồi quy, trang 181–188](references/mi3031-chap4.pdf#page=181)
- [Hệ số xác định và hệ số xác định hiệu chỉnh, trang 189–197](references/mi3031-chap4.pdf#page=189)

- [Kiểm định biên, mục 4.3.5, trang 199–203](references/mi3031-chap4.pdf#page=199)
- [Phần dư chuẩn hóa trong hồi quy đơn, trang 89](references/mi3031-chap4.pdf#page=89)

## 5. Sản phẩm của dự án

- [**Báo cáo**](../report/report.tex) trình bày đầy đủ phương pháp, kết quả và giới hạn.
- **[Bốn notebook](../notebooks/)** dùng các hàm trong [src](../src/) để tái lập và đối chiếu kết quả với [mã phân tích của báo cáo](../report/analysis.py).
- [**Slide**](../slide/slide.pdf) tóm tắt kết quả để trình bày trong 10–15 phút.
- [**Demo**](../demo/README.md) cho phép khám phá dữ liệu, mô phỏng lấy mẫu, so sánh hồ sơ, xem hồi quy 3D và kiểm tra độ nhạy.

## 6. Phụ lục báo cáo

- A. Kiểm tra độ nhạy khi bỏ một bản ghi trùng.
- B. Ma trận và kết quả tính toán trung gian.
- C. Các bảng thống kê và kiểm định chi tiết.
- D. Hướng dẫn tái lập bằng Python, tình trạng notebook và demo.
- E. Phân công công việc.

## 7. Phân công toàn dự án

Nguyễn Đức Thành phụ trách notebook 01–02 (khám phá dữ liệu và kiểm định hai kỳ vọng). Hồ Thị Trang Uyên phụ trách notebook 03–04 (hồi quy tuyến tính bội và phân tích độ nhạy). Hai thành viên chạy lại notebook của nhau để kiểm tra chéo. Xem [kế hoạch phân công và kiểm tra sản phẩm](work_plan.md). Phụ lục E tóm tắt trách nhiệm của hai thành viên trong toàn bộ dự án.
