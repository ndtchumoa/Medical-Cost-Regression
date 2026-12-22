# Mã phân tích thống kê

[Notebook](../notebooks/README.md) và [ứng dụng demo](../demo/README.md) dùng chung các hàm trong thư mục này.

| Tệp | Công việc |
|---|---|
| [data_processing.py](data_processing.py) | Đọc CSV, kiểm tra dữ liệu, tạo biến `smoke` và tổng hợp chi phí theo nhóm |
| [hypothesis_testing.py](hypothesis_testing.py) | So sánh chi phí trung bình bằng `compare_groups()` |
| [regression.py](regression.py) | Ước lượng mô hình bình phương tối thiểu bằng `fit_ols()` |
| [diagnostics.py](diagnostics.py) | Phân tích phần dư và so sánh mô hình |
| [visualization.py](visualization.py) | Vẽ biểu đồ và lưu PNG vào [report/figures](../report/figures/) |
| [notebook_format.py](notebook_format.py) | Định dạng kết quả hiển thị trong notebook |

## Ước lượng hai mô hình

Sau khi [cài môi trường Python](../notebooks/README.md), mở Python từ thư mục gốc của kho và chạy đoạn sau.

```python
from src.data_processing import EXTENDED, group_summary, load_data
from src.regression import fit_ols

df = load_data()
print(group_summary(df))
base = fit_ols(df)                 # age, bmi, smoke
extended = fit_ols(df, EXTENDED)   # thêm children
```

Khi sửa công thức, chạy [bộ kiểm thử](../tests/test_analysis.py) từ thư mục gốc trong PowerShell.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```
