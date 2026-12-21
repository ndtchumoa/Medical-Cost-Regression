# Demo phân tích chi phí y tế

Ứng dụng dùng React, TypeScript và Vite trong `frontend/`. FastAPI trong `backend/` đọc CSV và tính thống kê qua mã Python trong `src/` ở gốc dự án. Trang đầu hiển thị trung bình mẫu theo tình trạng hút thuốc, trước khi hiệu chỉnh theo tuổi và BMI.

## [Mở demo trực tuyến](https://ndtchumoa.github.io/Medical-Cost-Regression/)

GitHub Pages phục vụ giao diện và dữ liệu tĩnh. Khi mã phân tích, ứng dụng hoặc CSV thay đổi trên nhánh `main`, [GitHub Actions](../.github/workflows/pages.yml) chạy kiểm thử, build giao diện và gọi cùng hàm Python với `GET /api/overview` để tạo `overview.json`. Các thao tác lọc, mô phỏng và so sánh chạy trong trình duyệt. Bản trực tuyến cập nhật sau khi triển khai thành công.

Để tạo bản tĩnh trên máy sau khi cài đặt, chạy `npm.cmd --prefix demo/frontend run build:pages` rồi `.\.venv\Scripts\python.exe -m demo.export_pages`. Thư mục xuất bản là `demo/frontend/pages-dist/`. Bản chạy bằng FastAPI bên dưới vẫn đọc trực tiếp CSV.

## Cài đặt

Dùng Python 3.14 và Node.js 24. Chạy các lệnh PowerShell từ thư mục gốc của repository. Nếu đã có `.venv`, bỏ qua lệnh đầu tiên.

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r demo/backend/requirements.txt
npm.cmd --prefix demo/frontend ci
```

## Chạy khi thuyết trình

Sau khi cài đặt, tạo bản giao diện bằng `npm.cmd --prefix demo/frontend run build`. Chỉ cần build lại khi thay đổi giao diện. Từ thư mục gốc, chạy một lệnh để phục vụ cả ứng dụng và API trên máy.

```powershell
.\.venv\Scripts\python.exe -m demo
```

Mở [demo](http://127.0.0.1:8080/). Giữ terminal chạy trong lúc trình bày và nhấn Ctrl+C để dừng. Sau khi cài đặt và build, ứng dụng dùng CSV và phông chữ trên máy nên có thể trình bày khi không có mạng.

1. Từ Tổng quan, ghi nhận chênh lệch trực tiếp 23.615,96 USD. Vào Khám phá và lọc nhóm hút thuốc để xem 136 trong 139 hồ sơ vượt ngưỡng chung.
2. Ở Kiểm định, đổi α từ 5% xuống 1%. Khoảng tin cậy rộng hơn và vẫn nằm hoàn toàn trên 0.
3. Ở Hồi quy, giữ tuổi 40 và BMI 30, sau đó kéo thanh tuổi. Hai mức chi phí thay đổi nhưng hiệu ước lượng vẫn là 23.823,68 USD vì mô hình không có tương tác.
4. Chọn Phần dư và lần lượt xem 72 hồ sơ có phần dư lớn, 16 hồ sơ có ước lượng âm. Các bộ lọc giữ nguyên mô hình trên 1.338 hồ sơ.
5. Ở Độ nhạy, so sánh hai phương án riêng với mô hình chính. Hệ số hút thuốc giảm 12,28 USD khi thêm số người phụ thuộc và giảm 1,50 USD khi bỏ dòng trùng.

## Phát triển giao diện và API

Trong terminal thứ nhất, khởi động API.

```powershell
.\.venv\Scripts\python.exe -m uvicorn demo.backend.main:app --reload --reload-dir demo/backend --reload-dir src
```

Trong terminal thứ hai, khởi động React.

```powershell
npm.cmd --prefix demo/frontend run dev
```

Mở [ứng dụng](http://127.0.0.1:5173/) hoặc [tài liệu API](http://127.0.0.1:8000/docs). Vite chuyển các yêu cầu `/api` sang FastAPI ở cổng 8000. Dùng Ctrl+C ở mỗi terminal để dừng.

- `GET /api/health` kiểm tra trạng thái API.
- `GET /api/overview` đọc lại CSV khi tải trang. API trả về thống kê toàn mẫu, chi phí theo nhóm, kiểm định hai phía và kết quả của ba phương án hồi quy.
- `npm.cmd --prefix demo/frontend run build` kiểm tra kiểu và tạo bản build trong `demo/frontend/dist/`.

## Thao tác trên demo

| Trang | Thử trên giao diện |
| --- | --- |
| Tổng quan | Chọn trung bình hoặc trung vị. Di chuột hoặc nhấn vào từng bước trên biểu đồ waterfall để xem vì sao tuổi làm chênh lệch tăng 226,00 USD và BMI làm giảm 18,28 USD. |
| Khám phá dữ liệu | Lọc nhóm hút thuốc và chọn trục tuổi hoặc BMI. Ngưỡng ngoại lệ giữ nguyên theo toàn mẫu. |
| Kiểm định giả thuyết | Chọn α bằng 10%, 5% hoặc 1%. Trong mô phỏng, thay đổi cỡ mẫu từ 30 đến 500 mỗi nhóm rồi chọn một trong 40 khoảng để xem chi tiết. Mỗi lần rút có hoàn lại trong từng nhóm. Đổi α giữ nguyên các mẫu đã rút. |
| Hồi quy tuyến tính bội | Chọn **Hai hồ sơ riêng** để thay đổi từng đặc điểm. Bật **Thêm số người phụ thuộc** để dùng mô hình mở rộng. Ở **Hồi quy 3D**, kéo để xoay và chọn số người phụ thuộc cố định. Ở **Phần dư**, tìm số hồ sơ trong nhóm đang lọc. |
| Phân tích độ nhạy | Chọn từng phương án để xem thay đổi của hệ số và R² so với mô hình ba biến. |

Nhấn vào chỉ số có biểu tượng quyển sách để xem công thức. Dùng **PNG** để lưu hình hoặc **CSV** để tải số liệu tương ứng. Nút mặt trăng chuyển giao diện sáng và tối, trình duyệt ghi nhớ lựa chọn này.

Chọn **Thuyết trình** trên thanh tiêu đề để ẩn thanh bên và mở rộng vùng trình bày. Dùng **←** và **→** để chuyển trang khi con trỏ ở ngoài ô nhập liệu. Nhấn **Esc** để thoát.

## Kiểm thử

Giữ bản trình bày chạy ở cổng 8080. Mở terminal thứ hai tại thư mục gốc và chạy các lệnh sau với Chrome đã cài đặt.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe -m demo.check_api -v
node demo/frontend/smoke.mjs
```

Bài kiểm tra API đối chiếu dữ liệu và kết quả trả về với CSV và mã phân tích. Bài kiểm tra Chrome thử cả năm trang ở năm độ rộng từ 320 đến 1.440 px, kiểm tra thao tác và kiểm tra tệp PNG, CSV và thử tải lại khi API gặp lỗi. Ảnh kiểm tra nằm trong `demo/frontend/dist/`. Nếu dùng Vite Preview, đặt `$env:DEMO_URL='http://127.0.0.1:4173'` trước khi kiểm thử.

## Bản mẫu hồi quy

Mở trực tiếp [standalone/index.html](standalone/index.html) để chạy bản mẫu ngoại tuyến riêng. Khi CSV thay đổi, dùng `.\.venv\Scripts\python.exe demo/standalone/prepare.py` từ gốc dự án để cập nhật `model.js`.
