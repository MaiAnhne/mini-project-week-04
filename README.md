# Tuần 4 · Next.js và xác thực JWT

[← Kho tổng Weekly Mini Projects](https://github.com/MaiAnhne/Weekly-mini-projects)

Hai buổi đầu xây dựng giao diện tài khoản kết nối [FastAPI tuần 1](https://github.com/MaiAnhne/mini-project-week-01). Người dùng có thể tạo tài khoản, đăng nhập, xem hồ sơ và đăng xuất.

## Chạy trên máy cá nhân

Cần Git, Python 3.12 và Node.js 22. Mở hai cửa sổ PowerShell tại cùng thư mục lưu dự án.

### 1. Khởi động FastAPI

```powershell
git clone https://github.com/MaiAnhne/mini-project-week-01.git
cd mini-project-week-01/src
py -3.12 -m venv .venv
./.venv/Scripts/python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
```

Đặt SECRET_KEY và DEFAULT_ADMIN_PASSWORD riêng, giữ SQLite rồi lưu tệp. Chạy lệnh sau và mở [Swagger](http://127.0.0.1:8000/docs) để kiểm tra.

```powershell
./.venv/Scripts/python.exe -m uvicorn main:app --port 8000
```

### 2. Khởi động Next.js

Trong cửa sổ thứ hai, chạy các lệnh sau.

```powershell
git clone https://github.com/MaiAnhne/mini-project-week-04.git
cd mini-project-week-04/src/frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Mở [Đăng ký](http://localhost:3000/register). Nếu FastAPI dùng cổng khác, sửa API_BASE_URL trong .env.local và khởi động lại Next.js.

## Buổi 1 · App Router và React Hooks

- App Router dùng app/layout.tsx cho bố cục chung và app/login/page.tsx cho trang đăng nhập. Với Pages Router, đường dẫn tương ứng thường đặt trong pages/login.tsx.
- components/AuthPanel.tsx dùng chung cho đăng ký và đăng nhập. Tailwind CSS chuyển bố cục từ một sang hai cột trên màn hình rộng.
- Trong app/login/form.tsx, useState quản lý lỗi và trạng thái gửi, useRef tham chiếu ô nhập, useEffect đặt con trỏ khi đổi form.

## Buổi 2 · Kết nối API và bảo vệ hồ sơ

Axios gửi yêu cầu từ trình duyệt đến Route Handler của Next.js. Sau khi FastAPI xác thực, Next.js lưu JWT vào cookie HttpOnly. Middleware chuyển khách chưa có cookie về trang đăng nhập. Server Component lấy hồ sơ qua GET /users/me bằng fetch và Bearer token trước khi hiển thị.

1. Mở [Hồ sơ](http://localhost:3000/dashboard) trong cửa sổ riêng tư. Trang phải chuyển về /login.
2. Đăng ký, thử mật khẩu sai rồi đăng nhập đúng bằng tên hoặc email.
3. Tải lại trang để kiểm tra phiên. Đăng xuất rồi mở lại /dashboard để kiểm tra chuyển hướng.

Dừng máy chủ bằng Ctrl+C. Tại src/frontend, chạy `npm run typecheck` và `npm run build` để kiểm tra trước khi triển khai.
