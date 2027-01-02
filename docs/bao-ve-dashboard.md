# Demo và giải thích dashboard

## Chạy thử trước khi trình bày

Mở [hướng dẫn khởi động](../README.md). Dùng tài khoản quản trị và một SKU thử chưa tồn tại. Chỉ sửa hoặc xóa mặt hàng vừa tạo.

| Thao tác | Kết quả cần chỉ ra |
|---|---|
| Mở /dashboard trong cửa sổ riêng tư | Middleware chuyển tới /login. |
| Đăng nhập rồi tải lại trang | Máy chủ gọi /users/me. Trình duyệt nhận cookie HttpOnly. Tránh chiếu giá trị token. |
| Thêm sản phẩm tồn 8, sửa thành 3 | Tổng số mã tăng một khi thêm. Khi sửa, nhóm sắp hết tăng một, tổng số mã giữ nguyên. |
| Chọn lát Sắp hết rồi tìm SKU | Bảng chỉ hiện mặt hàng còn từ 1 đến 5 đơn vị. Xóa sản phẩm thử, quay về Tổng quan và kiểm tra tổng ban đầu. |
| Cuộn mục Người dùng | Trong Network tìm users/all. Mỗi lần tải thêm 20 dòng, skip tăng 20. Kiểm tra Elements để thấy chỉ các dòng gần màn hình được dựng. |
| Mở Luồng dữ liệu rồi đăng xuất | Xem ba sơ đồ. Truy cập lại dashboard phải trở về đăng nhập. |

## Vì sao chia mã nguồn như vậy?

- `app/dashboard/page.tsx` chạy trên máy chủ. Middleware chỉ kiểm tra có cookie. FastAPI xác minh phiên trước khi Next.js trả giao diện. SSR giúp quyết định chuyển hướng sớm.
- `app/dashboard/Dashboard.tsx` chạy phía trình duyệt. CSR cho phép lọc, sửa và chuyển trang tại chỗ. Sau CRUD, dashboard cập nhật thống kê và bảng sản phẩm, giữ danh mục đã có. Tạo danh mục mới cập nhật danh sách tại chỗ. Nút tải lại lấy cả danh mục từ máy chủ.
- `app/dashboard/components/` chứa thẻ, biểu đồ, bảng, trình sửa và khung điều hướng riêng của dashboard. `components/` dành cho giao diện tài khoản. `types/dto.ts` định nghĩa dữ liệu trao đổi với API.
- `lib/api.ts` gọi Axios cùng nguồn qua /api. Route Handler giới hạn đường dẫn và phương thức. `lib/auth.ts` đọc cookie trên máy chủ và thêm Authorization Bearer khi gọi FastAPI. Backend quyết định quyền, kể cả khi người dùng tự gửi request.
- API tuần 1 phục vụ hồ sơ và xác thực. API tuần 3 bổ sung sản phẩm, danh mục và thống kê. Chạy hai chế độ lần lượt để tránh trùng cổng. Tài khoản thuộc cơ sở dữ liệu của từng backend.

## Câu hỏi thường gặp

**Vì sao cần cả phân trang lẫn cuộn ảo?** Phân trang giảm dữ liệu truyền mỗi lần. Cuộn vô hạn tự yêu cầu trang kế. Cuộn ảo giới hạn số phần tử DOM. Bộ nhớ vẫn tăng theo số hàng đã tải. Debounce chờ người dùng ngừng gõ, AbortController hủy truy vấn cũ khi đổi bộ lọc.

**Tại sao biểu đồ không đổi khi tìm kiếm?** API overview tính toàn kho. API page chỉ trả danh sách đã lọc. Biểu đồ thanh đếm đơn vị, biểu đồ vành khuyên đếm mã hàng. Sơ đồ Mermaid mô tả kiến trúc, không theo dõi máy chủ trực tiếp.

## Kiểm thử tích hợp

Từ repo tổng đã tải đủ submodule, cài Node.js 22, Edge, Docker Desktop và Python có các thư viện trong `week-03/src/requirements.txt`. Ví dụ sau dùng môi trường Python riêng ở thư mục tổng.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r week-03/src/requirements.txt
cd week-04/src/frontend
npm ci
npm run typecheck
npm run build
cd ../../..
.\.venv\Scripts\python.exe week-04/src/frontend/tests/day4.py
.\.venv\Scripts\python.exe week-04/src/frontend/tests/day5.py
.\.venv\Scripts\python.exe week-04/src/frontend/tests/docker_dashboard.py
```

Hai bài đầu dùng SQLite tạm. Bài cuối khởi chạy MySQL, Redis và MongoDB trong ba container riêng trên cổng loopback ngẫu nhiên. FastAPI và Next.js chạy trên máy. Bài kiểm tra gọi đồng bộ trực tiếp để xác minh bản sao và sync_logs, không phải chờ lịch chạy hằng ngày. Nếu hai repo ở vị trí khác, đặt `WEEK03_SRC` thành đường dẫn tuyệt đối đến thư mục src của backend tuần 3.

### Kiểm tra riêng chế độ phát triển

Dừng Next.js nếu đang chạy và kiểm tra `WEEK01_AUTH_ONLY` trong `.env.local` đang là `false` hoặc chưa đặt. Từ thư mục tổng, chạy `.\.venv\Scripts\python.exe week-04/src/frontend/tests/day5.py --dev`. Bài này dùng `npm run dev` và chờ tối đa 90 giây cho mỗi thao tác để Next.js biên dịch trang lần đầu. Build lại nếu muốn kiểm tra production sau khi chạy dev vì cả hai chế độ dùng thư mục `.next`.
