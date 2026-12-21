# Demo phân tích chi phí y tế

Ứng dụng dùng React, TypeScript và Vite trong `frontend/`. FastAPI trong `backend/` đọc CSV và tính thống kê qua mã Python trong `src/` ở gốc dự án. Trang đầu hiển thị trung bình mẫu theo tình trạng hút thuốc, trước khi hiệu chỉnh theo tuổi và BMI.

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

## Giao diện React

Trang Tổng quan dùng toàn bộ hồ sơ, kể cả dòng trùng. Biểu đồ phân phối chia chi phí thành các khoảng rộng 2.500 USD, tính cận dưới và loại cận trên. Di chuột, chạm vào biểu đồ hoặc dùng phím mũi tên để xem số hồ sơ từng nhóm. Chuyển giữa trung bình và trung vị chỉ thay đổi phần so sánh chi phí. Kiểm định luôn xét chênh lệch trung bình.

- **Khám phá dữ liệu** cho phép lọc theo tình trạng hút thuốc và chọn tuổi hoặc BMI làm trục ngang. Chọn một điểm hoặc dùng phím mũi tên trên thanh trượt để xem hồ sơ. Ngưỡng IQR luôn tính trên toàn mẫu.
- **Kiểm định giả thuyết** cho phép chọn mức ý nghĩa 10%, 5% hoặc 1%. Khoảng tin cậy và giá trị tới hạn thay đổi theo lựa chọn.
- **Hồi quy tuyến tính bội** so sánh hai nhóm cùng tuổi và BMI. Thử tuổi 40 và BMI 30 để kiểm tra hệ số hút thuốc 23.823,68 USD. Hai mức chi phí được làm tròn riêng. Có thể xem kiểm định t và chọn từng điểm trên đồ thị phần dư.
- **Phân tích độ nhạy** so sánh riêng việc bổ sung số người phụ thuộc và việc bỏ dòng trùng với mô hình chính. Chênh lệch được tính trên số liệu chưa làm tròn.

Bộ lọc của trang Khám phá chỉ áp dụng trong trang đó. Trình duyệt lưu lựa chọn thu gọn thanh bên trên máy tính. Trên điện thoại, mở menu ở góc trái và dùng nút đóng hoặc phím Escape để thoát.

- `frontend/src/components/layout/Shell.tsx` quản lý thanh bên, tiêu đề và điều hướng theo URL hash.
- `frontend/src/styles.css` chứa màu sắc và kiểu chữ dùng chung của Tailwind CSS. Phông Be Vietnam Pro được đóng gói cục bộ.
- `frontend/src/components/ui/` chứa các thành phần shadcn/ui. Cấu hình nằm trong `frontend/components.json`.

## Kiểm thử

Giữ bản trình bày chạy ở cổng 8080. Mở terminal thứ hai tại thư mục gốc và chạy các lệnh sau với Chrome đã cài đặt.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
.\.venv\Scripts\python.exe -m demo.check_api -v
node demo/frontend/smoke.mjs
```

Bài kiểm tra API đối chiếu dữ liệu và kết quả trả về với CSV và mã phân tích. Bài kiểm tra Chrome thử cả năm trang ở năm độ rộng từ 320 đến 1.440 px, kiểm tra thao tác và thử tải lại khi API gặp lỗi. Ảnh kiểm tra nằm trong `demo/frontend/dist/`. Nếu dùng Vite Preview, đặt `$env:DEMO_URL='http://127.0.0.1:4173'` trước khi kiểm thử.

## Bản mẫu hồi quy

Mở trực tiếp [index.html](index.html) để chạy bản mẫu ngoại tuyến riêng. Khi CSV thay đổi, dùng `.\.venv\Scripts\python.exe demo/prepare.py` từ gốc dự án để cập nhật `model.js`.
