import axios from "axios";
export const api = axios.create({
  baseURL: "/api",
  headers: { "X-Dashboard": "1" },
});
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
      422: "Kiểm tra lại thông tin đăng nhập.",
    };
    if (e.config?.url === "/register") {
      errors[409] = "Tên đăng nhập hoặc email đã được sử dụng.";
      errors[422] = "Kiểm tra lại tên đăng nhập, email và mật khẩu.";
    }
    return Promise.reject(
      new Error(errors[status] || "Không kết nối được FastAPI. Hãy thử lại."),
    );
  },
);
