import axios from "axios";
// Gửi yêu cầu qua Next.js để máy chủ gắn JWT khi gọi FastAPI.
export const api = axios.create({
  baseURL: "/api",
  headers: { "X-Dashboard": "1" },
});
// Giữ người dùng ở biểu mẫu khi sai mật khẩu, chuyển về đăng nhập nếu phiên hết hạn.
api.interceptors.response.use(
  (r) => r,
  (e) => {
    const status = e.response?.status;
    if (status === 401 && e.config?.url !== "/login")
      location.replace("/login");
    const errors: Record<number, string> = {
      401: "Tài khoản hoặc mật khẩu không đúng.",
      403: "Bạn không có quyền thực hiện thao tác này.",
      404: "Không tìm thấy dữ liệu. Kiểm tra địa chỉ API.",
      409: "SKU hoặc đường dẫn đã tồn tại.",
      422: "Kiểm tra lại các trường, giá và số lượng.",
    };
    if (e.config?.url === "/register") {
      errors[409] = "Tên đăng nhập hoặc email đã được sử dụng.";
      errors[422] = "Kiểm tra lại tên đăng nhập, email và mật khẩu.";
    }
    if (e.config?.url === "/categories") {
      errors[409] = "Danh mục trùng đường dẫn. Chọn danh mục có sẵn hoặc đổi tên.";
      errors[422] = "Tên danh mục không hợp lệ.";
    }
    return Promise.reject(
      new Error(errors[status] || "Không kết nối được FastAPI. Hãy thử lại."),
    );
  },
);
