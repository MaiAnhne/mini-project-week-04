# Buổi 5 · Từ đăng nhập đến biểu đồ tồn kho

## Chạy bản production trên máy

Khởi động backend tuần 3 theo README. Dừng Next.js đang chạy trong cùng thư mục trước khi build. Mở PowerShell từ repo tổng và chạy các lệnh sau với Node.js 22.

```powershell
cd week-04/src/frontend
$env:WEEK01_AUTH_ONLY = "false"
$env:API_BASE_URL = "http://127.0.0.1:8000"
npm ci
npm run typecheck
npm run build
npm start
```

Nếu chạy qua Nginx, đặt `API_BASE_URL` thành `http://127.0.0.1/api` trước khi khởi động. Mở [trang đăng nhập](http://localhost:3000/login) bằng tài khoản tuần 3.

## Đọc dữ liệu trên dashboard

1. Next.js nhận JWT từ FastAPI và đặt cookie HttpOnly. Khi tải dashboard, máy chủ gọi `/users/me` để xác minh phiên trước khi trả trang.
2. Dashboard dùng Axios gọi `/api/products/overview`. Next.js chuyển tiếp yêu cầu kèm Bearer JWT. FastAPI tính tổng trên toàn kho. Biểu đồ thanh xếp theo số đơn vị, biểu đồ vành khuyên đếm số mã hàng.
3. Trong `app/dashboard/components/Chart.tsx`, số mã còn hàng bằng tổng trừ số sắp hết và hết hàng. Chọn **Sắp hết** để gọi `/products/page?stock=low` kèm tham số phân trang. Mỗi dòng có tồn kho từ 1 đến 5.
4. Thử sửa tồn kho một sản phẩm từ 6 xuống 5. Sau khi lưu, dashboard tải lại thống kê. Nhóm sắp hết tăng một mã, tổng số mã giữ nguyên. Khôi phục số lượng ban đầu sau khi thử.
5. Mở **Luồng dữ liệu**. `app/dashboard/components/Flow.tsx` chỉ tải Mermaid khi cần. Các sơ đồ mô tả kiến trúc. Nhánh Redis 30 giây áp dụng cho `GET /products`. Hai API phân trang và thống kê đọc MySQL trực tiếp.

## Kiểm thử tự động

Sau khi build, dùng môi trường Python đã cài phụ thuộc tuần 3. Từ thư mục tổng, chạy với Edge đã cài trên máy.

```powershell
.\.venv\Scripts\python.exe week-04/src/frontend/tests/day5.py
```

Có thể đặt `$env:BROWSER_CHANNEL = "chrome"` nếu dùng Chrome. Trình kiểm thử khởi động FastAPI và Next.js trên hai cổng tạm, tạo 300 sản phẩm trong SQLite riêng rồi dọn dẹp khi kết thúc. Kiểm thử đối chiếu biểu đồ với API, kiểm tra bộ lọc, Mermaid, màn hình hẹp và đăng xuất. MySQL, Redis và MongoDB cần kiểm tra riêng trên Docker.
