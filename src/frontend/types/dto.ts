export type User = {
  id: number;
  username: string;
  full_name: string | null;
  email: string;
  role: string;
  is_active: boolean;
};
export type Product = {
  id: number;
  name: string;
  sku: string;
  price: string;
  stock: number;
  status: "active" | "inactive" | "archived";
  slug: string;
  category_id: number | null;
  cost_price: string | null;
  description: string | null;
  attributes: Record<string, unknown> | null;
  image_url: string | null;
};
export type Category = { id: number; name: string };

// Thống kê toàn kho do API tổng hợp, độc lập với trang sản phẩm đang hiển thị.
export type Inventory = {
  total: number;
  stock: number;
  empty: number;
  low: number;
  top: Pick<Product, "id" | "name" | "stock">[];
};
