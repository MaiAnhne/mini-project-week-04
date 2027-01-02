# Buổi 4 · Phân trang API và cuộn ảo

## Chạy và quan sát

Dùng phiên bản backend tuần 3 đi kèm thay đổi buổi 4. Nếu backend đang chạy bằng Docker, dựng lại dịch vụ backend từ mã mới với đúng dự án Compose. Với Uvicorn, khởi động lại nếu chưa bật tự tải lại. Kiểm tra Swagger có cả hai đường dẫn `/products/page` và `/products/overview`.

Trong `week-04/src/frontend`, đặt `WEEK01_AUTH_ONLY=false` và `API_BASE_URL=http://127.0.0.1:8000` cho Uvicorn hoặc `http://127.0.0.1/api` cho Nginx. Chạy `npm ci` rồi `npm run dev`. Đăng nhập bằng quản trị viên tuần 3.

1. Mở **Người dùng**. Trên desktop có bốn cột. Khi màn hình rộng tối đa 799 px, mỗi hàng chuyển thành thẻ gồm tên, email, vai trò và trạng thái.
2. Trong DevTools → Network, lọc theo `users/all`. Khi có hơn 20 tài khoản, cuộn gần cuối để xem `skip` tăng từ 0 lên 20, 40… Trang cuối có ít hơn 20 dòng sẽ dừng tải. Nếu tổng chia hết cho 20, cần thêm một yêu cầu trả về danh sách rỗng.
3. Thử lọc vai trò, trạng thái và tìm theo tên hoặc email. Mỗi lần đổi bộ lọc sẽ hủy yêu cầu cũ và bắt đầu lại từ đầu. Tìm kiếm chờ 300 ms sau lần gõ cuối.
4. Mở **Sản phẩm** và đổi trang. Mỗi trang có tối đa 10 mặt hàng. Kiểm tra tổng kho trên tab **Tổng quan** khi đang lọc để thấy số liệu toàn kho độc lập với danh sách.

## Cơ chế

| Thành phần | Trách nhiệm |
| --- | --- |
| [Table.tsx](../src/frontend/app/dashboard/components/Table.tsx) | Axios tải từng đợt 20 dòng. TanStack Virtual dựng các dòng gần khung nhìn, thêm tối đa 4 dòng đệm mỗi phía. Hàng desktop cao 72 px, thẻ mobile cao 132 px. |
| [useDebouncedValue.ts](../src/frontend/lib/useDebouncedValue.ts) | Trì hoãn cập nhật từ khóa và hủy bộ hẹn giờ cũ khi nhập tiếp. |
| [api.ts](../src/frontend/lib/api.ts) và [Route Handler](../src/frontend/app/api/%5B...path%5D/route.ts) | Axios xử lý lỗi chung. Next.js chuyển tiếp tham số phân trang và gửi Bearer token phía máy chủ. |
| [ProductTable.tsx](../src/frontend/app/dashboard/components/ProductTable.tsx) | Đọc từng trang theo tên, SKU, danh mục hoặc mức tồn. |
| [Dashboard.tsx](../src/frontend/app/dashboard/Dashboard.tsx) và [Chart.tsx](../src/frontend/app/dashboard/components/Chart.tsx) | Đọc số liệu tổng hợp và sáu sản phẩm có tồn kho cao nhất. React.memo và useCallback hạn chế render lại biểu đồ. |

Cuộn vô hạn giảm lượng dữ liệu tải ban đầu. Cuộn ảo giảm số phần tử DOM. Các hàng đã tải vẫn nằm trong bộ nhớ JavaScript. Danh sách phân trang theo offset có thể thay đổi vị trí nếu tài khoản bị xóa giữa hai lượt tải.

## Kiểm thử tự động

Cần Node.js 22+, Edge và môi trường Python đã cài `week-03/src/requirements.txt`. Dừng Next.js dev trước khi build. Từ thư mục chứa hai tuần, chạy trong PowerShell.

```powershell
cd week-04/src/frontend
npm ci
npm run typecheck
npm run build
../../../week-03/src/.venv/Scripts/python.exe tests/day4.py
```

Có thể thay đường dẫn Python bằng `../../../.venv/Scripts/python.exe` nếu môi trường ảo đặt tại thư mục tổng. Nếu hai tuần không nằm cạnh nhau, đặt `WEEK03_SRC` thành đường dẫn tuyệt đối đến thư mục src của tuần 3. Đặt `BROWSER_CHANNEL=chrome` nếu muốn chạy bằng Chrome.

[day4.py](../src/frontend/tests/day4.py) tạo SQLite tạm, 1.000 người dùng mẫu, một admin, 300 sản phẩm và hai máy chủ loopback. Redis và MongoDB bị tắt trong phiên thử. Dữ liệu thử tự xóa sau khi kết thúc. [day4.mjs](../src/frontend/tests/day4.mjs) kiểm tra phân trang, tìm kiếm, cuộn qua 51 trang, số dòng DOM, bộ lọc mobile, thông báo rỗng, phục hồi sau HTTP 503 và đăng xuất.

Để chạy kiểm thử API riêng, vào `week-03/src` và chạy `python -m pytest -q` bằng môi trường đã cài phụ thuộc.

### Đọc kết quả đo

Lần chạy Edge tại 1366 × 850 sau khi tải 1.001 tài khoản có 15 hàng DOM ở giữa danh sách. Trên viewport 390 × 844, bài test kiểm tra chiều cao thẻ và trang không tràn ngang.

Phép đo phụ sao chép cùng một mẫu hàng vào vùng ẩn và yêu cầu trình duyệt tính bố cục 5 lần mỗi kích thước. Trung vị đo được là 2,5 ms với 15 hàng và 220,6 ms với 1.001 hàng. Thời gian này chỉ phản ánh chi phí tạo và bố trí DOM trong lần thử, không đo kết xuất React toàn trang, FPS hay độ trễ mạng.
