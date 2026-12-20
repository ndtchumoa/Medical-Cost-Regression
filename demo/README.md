# Demo phân tích chi phí y tế

Ứng dụng dùng React, TypeScript và Vite trong `frontend/`. FastAPI trong `backend/` đọc CSV và tính thống kê qua mã Python trong `src/` ở gốc dự án. Trang đầu hiển thị trung bình mẫu theo tình trạng hút thuốc, trước khi hiệu chỉnh theo tuổi và BMI.

## Cài đặt

Dùng Python 3.14 và Node.js 24. Chạy các lệnh PowerShell từ thư mục gốc của repository. Nếu đã có `.venv`, bỏ qua lệnh đầu tiên.

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r demo/backend/requirements.txt
npm.cmd --prefix demo/frontend ci
```

## Chạy thử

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

Thanh bên có 5 mục. Trang Tổng quan cho phép đổi giữa trung bình và trung vị. Bốn mục còn lại hiển thị kết quả tóm tắt. Trình duyệt lưu lựa chọn thu gọn thanh bên trên máy tính. Trên điện thoại, mở menu ở góc trái và dùng nút đóng hoặc phím Escape để thoát.

- `frontend/src/components/layout/Shell.tsx` quản lý thanh bên, tiêu đề và điều hướng theo URL hash.
- `frontend/src/styles.css` chứa màu sắc và kiểu chữ dùng chung của Tailwind CSS. Phông Be Vietnam Pro được đóng gói cục bộ.
- `frontend/src/components/ui/` chứa các thành phần shadcn/ui. Cấu hình nằm trong `frontend/components.json`.

Để kiểm tra bằng Chrome, giữ FastAPI chạy, build frontend rồi chạy `npm.cmd --prefix demo/frontend run preview`. Trong terminal khác chạy `node demo/frontend/smoke.mjs`. Bài kiểm tra dùng bản build tại cổng 4173 và dữ liệu CSV gốc.

## Bản mẫu hồi quy

Mở trực tiếp [index.html](index.html) để chạy bản mẫu ngoại tuyến riêng. Khi CSV thay đổi, dùng `.\.venv\Scripts\python.exe demo/prepare.py` từ gốc dự án để cập nhật `model.js`.
