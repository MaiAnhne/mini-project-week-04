# Tuần 4 · Dashboard quản lý cửa hàng

[Kho tổng](https://github.com/MaiAnhne/Weekly-mini-projects) · [Hướng dẫn demo và giải thích kiến trúc](docs/bao-ve-dashboard.md)

Dashboard Next.js 15 dùng FastAPI tuần 3 để quản lý sản phẩm, tìm tài khoản và xem thống kê. Backend này kế thừa phần xác thực của tuần 1 và bổ sung API kho hàng. Chế độ hồ sơ riêng vẫn dùng được với backend tuần 1.

## Chạy dashboard từ đầu

1. Khởi động [backend tuần 3](https://github.com/MaiAnhne/mini-project-week-03#readme) theo hướng dẫn Docker Compose. Kiểm tra [dịch vụ dữ liệu](http://127.0.0.1/api/health/services) và nạp sản phẩm mẫu nếu muốn xem biểu đồ có dữ liệu.
2. Cài Git, Node.js 22 và mở PowerShell tại thư mục muốn lưu dự án.

```powershell
git clone https://github.com/MaiAnhne/mini-project-week-04.git
cd mini-project-week-04/src/frontend
Copy-Item .env.example .env.local
$env:API_BASE_URL = "http://127.0.0.1/api"
npm ci
npm run dev
```

3. Mở [dashboard](http://localhost:3000/dashboard). Đăng nhập bằng tài khoản quản trị tuần 3 để xem đủ chức năng. Người dùng tự đăng ký có quyền hạn chế.

Nếu chạy Uvicorn trực tiếp, dùng `http://127.0.0.1:8000`. Để lưu cấu hình cho lần sau, sửa `API_BASE_URL` trong `.env.local`. Biến PowerShell ưu tiên hơn tệp này. Nếu từng chạy buổi 1–2, đặt `WEEK01_AUTH_ONLY=false` và khởi động lại Next.js. Không đưa tệp môi trường cá nhân lên Git.

## Tùy chọn · Chỉ chạy hồ sơ buổi 1–2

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
$env:WEEK01_AUTH_ONLY = "true"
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


## Buổi 3 · Dashboard quản lý kho

Để xem dashboard, khởi động [Chợ Xanh tuần 3](https://github.com/MaiAnhne/mini-project-week-03#readme) bằng Docker Compose và kiểm tra [kết nối dữ liệu](http://localhost/api/health/services). Có thể nạp bộ sản phẩm mẫu theo hướng dẫn tuần 3.

Tại `src/frontend`, chạy `npm ci` nếu chưa cài thư viện. Dừng Next.js cũ rồi chạy trong PowerShell.

```powershell
$env:API_BASE_URL = "http://127.0.0.1/api"
$env:WEEK01_AUTH_ONLY = "false"
npm run dev
```

Mở [Đăng nhập](http://localhost:3000/login) và dùng tài khoản tuần 3. Để xem lại hồ sơ buổi 2, đặt `WEEK01_AUTH_ONLY=true` và dùng API tuần 1 theo hướng dẫn trên.

- `MarketShell.tsx` tổ chức thanh điều hướng, menu di động và vùng nội dung bằng Grid và Flexbox. Nút mặt trăng lưu lựa chọn giao diện vào localStorage.
- `SummaryCard.tsx` hiển thị số liệu từ API. `Chart.tsx` so sánh tồn kho và phân nhóm theo số lượng. Nhấn **Sắp hết** để lọc những mặt hàng còn 1–5 đơn vị.
- `ProductTable.tsx` hiển thị sản phẩm dạng bảng hoặc thẻ tùy chiều rộng. `Table.tsx` hiển thị danh sách tài khoản cho quản trị viên.
- `app/dashboard/loading.tsx` cung cấp giao diện chờ qua Suspense của App Router. Dashboard cũng hiển thị khung chờ trong lúc Axios tải thống kê và danh mục.

## Buổi 4 · Phân trang và cuộn ảo

Dùng cấu hình buổi 3 với backend tuần 3 có API `/products/page` và `/products/overview`. Chạy lại `npm ci` trước khi khởi động giao diện.

- Quản trị viên có thể tìm tài khoản, lọc theo vai trò và trạng thái. Bảng tải thêm 20 tài khoản mỗi lần và chỉ dựng các hàng gần vùng hiển thị.
- Mỗi trang sản phẩm có tối đa 10 mặt hàng. Thống kê tổng kho độc lập với bộ lọc.

[Xem cơ chế, cách chạy kiểm thử và kết quả đo](docs/buoi-4-pagination-virtual-scroll.md).

## Buổi 5 · Biểu đồ và sơ đồ dữ liệu

Trong **Tổng quan**, biểu đồ thanh hiển thị tối đa sáu mặt hàng có tồn kho cao nhất. Biểu đồ vành khuyên cho biết tỷ lệ mặt hàng theo trạng thái. Nhấn vào một lát hoặc nút chú giải để mở danh sách đã lọc. Mỗi mặt hàng được tính một lần, bất kể còn bao nhiêu đơn vị.

Mở **Luồng dữ liệu** để xem ba sơ đồ Mermaid về xác thực, truy vấn tồn kho và đồng bộ. [Hướng dẫn chạy bản production và kiểm thử buổi 5](docs/buoi-5-truc-quan-hoa.md).

## Bản đồ mã nguồn

| Buổi | Nội dung | Tệp trong src/frontend |
|---|---|---|
| 1 | App Router, layout và form | [layout.tsx](src/frontend/app/layout.tsx), [form.tsx](src/frontend/app/login/form.tsx) |
| 2 | Xác thực phiên, chuyển tiếp JWT | [middleware.ts](src/frontend/middleware.ts), [auth.ts](src/frontend/lib/auth.ts) |
| 3 | Giao diện và trạng thái chờ | [Dashboard.tsx](src/frontend/app/dashboard/Dashboard.tsx), [loading.tsx](src/frontend/app/dashboard/loading.tsx) |
| 4 | Phân trang và cuộn ảo | [ProductTable.tsx](src/frontend/app/dashboard/components/ProductTable.tsx), [Table.tsx](src/frontend/app/dashboard/components/Table.tsx) |
| 5 | Thống kê và sơ đồ | [Chart.tsx](src/frontend/app/dashboard/components/Chart.tsx), [Flow.tsx](src/frontend/app/dashboard/components/Flow.tsx) |

## Luồng xử lý

```mermaid
flowchart TD
  A[Đăng nhập] --> B[Next.js]
  B --> C[FastAPI]
  C -->|JWT| D[Cookie HttpOnly]
  D --> E[Dashboard SSR]
  E -->|Xác minh phiên| F[GET /users/me]
  F -->|Hợp lệ| G[Dashboard CSR]
  G --> H[Axios qua /api]
  H -->|Bearer JWT| C
  C --> I[(MySQL)]
  C --> J[(Redis)]
  I -->|Đồng bộ hằng ngày| K[(MongoDB)]
```

Bảng sản phẩm lấy 10 dòng mỗi trang từ `/products/page`. Biểu đồ lấy số liệu toàn kho từ `/products/overview`. Bảng tài khoản tải 20 dòng mỗi lần. Xem [kịch bản kiểm thử](docs/bao-ve-dashboard.md#kiểm-thử-tích-hợp) để kiểm tra bằng SQLite hoặc Docker.
