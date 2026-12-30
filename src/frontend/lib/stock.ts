export const levels = ["Còn hàng", "Sắp hết", "Hết hàng"];
export const level = (stock: number) => (stock === 0 ? 2 : stock <= 5 ? 1 : 0);
