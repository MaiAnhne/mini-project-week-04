export const levels = ["Còn hàng", "Sắp hết", "Hết hàng"];
// Giữ ngưỡng phân loại đồng nhất với API, từ 1 đến 5 sản phẩm là sắp hết.
export const level = (stock: number) => (stock === 0 ? 2 : stock <= 5 ? 1 : 0);
