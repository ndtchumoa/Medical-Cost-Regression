# Dữ liệu bảo hiểm y tế

[insurance.csv](insurance.csv) chứa 1.338 hồ sơ mô phỏng, mỗi dòng là một hồ sơ. Nhóm dùng bộ [Medical Cost Personal Datasets của Miri Choi](https://www.kaggle.com/datasets/mirichoi0218/insurance/data). Xem thêm [mô tả dữ liệu trong tài liệu gói liver](https://cran.r-project.org/web/packages/liver/liver.pdf#page=30).

| Cột | Ý nghĩa | Đơn vị hoặc giá trị |
|---|---|---|
| `age` | Tuổi | Năm |
| `sex` | Giới tính | `female`, `male` |
| `bmi` | Chỉ số khối cơ thể | kg/m² |
| `children` | Số người phụ thuộc | Số nguyên từ 0 đến 5 |
| `smoker` | Tình trạng hút thuốc | `yes` hoặc `no` |
| `region` | Vùng cư trú tại Hoa Kỳ | `northeast`, `northwest`, `southeast`, `southwest` |
| `charges` | Chi phí y tế, biến cần giải thích | USD |

## Quy ước phân tích

- CSV dùng dấu phẩy để phân cột và dấu chấm thập phân. Bản hiện tại không có ô thiếu.
- [load_data()](../src/data_processing.py) đánh số hồ sơ từ 1 theo thứ tự dòng và tạo biến `smoke` bằng 1 nếu hút thuốc, 0 nếu không. Cột này chỉ tồn tại sau khi đọc dữ liệu.
- Có hai dòng giống nhau trên cả 7 cột. Mô hình chính giữ đủ 1.338 dòng vì CSV không có mã định danh để xác nhận hai dòng thuộc cùng một người. [Phân tích độ nhạy](../notebooks/04_sensitivity_analysis.ipynb) thử bỏ một dòng và ước lượng lại trên 1.337 dòng.
- Nhóm giữ các khoản chi cao trong mẫu. Trong 139 hồ sơ vượt ngưỡng chung 34.489,35 USD, có 136 hồ sơ thuộc nhóm hút thuốc.

Xem [phân tích khám phá dữ liệu](../notebooks/01_data_exploration.ipynb) để đối chiếu phân phối và các nhóm.
