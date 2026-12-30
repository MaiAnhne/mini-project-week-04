import { useState, useMemo } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  Search,
  Box,
} from "lucide-react";
import type { Category, Product } from "@/types/dto";
import { level, levels } from "@/lib/stock";
type Props = {
  items: Product[];
  categories: Category[];
  canEdit: boolean;
  admin: boolean;
  edit: (item: Product) => void;
  remove: (item: Product) => void;
  initialLevel: number;
  error: string;
};
export default function ProductTable({
  items,
  categories,
  canEdit,
  admin,
  edit,
  remove,
  initialLevel,
  error,
}: Props) {
  const [query, setQuery] = useState(""),
    [group, setGroup] = useState(""),
    [stock, setStock] = useState(initialLevel),
    [page, setPage] = useState(0);
  const rows = useMemo(
    () =>
      items.filter(
        (p) =>
          (!group || String(p.category_id ?? "none") === group) &&
          (stock < 0 || level(p.stock) === stock) &&
          (p.name + " " + p.sku)
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [items, group, stock, query],
  );
  const pages = Math.max(1, Math.ceil(rows.length / 10)),
    current = Math.min(page, pages - 1);
  return (
    <section className="card catalog">
      <div className="toolbar">
        <h2>
          Danh sách sản phẩm <span>{rows.length}</span>
        </h2>
        <div className="filters">
          <div className="search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Tìm tên hoặc SKU"
              aria-label="Tìm sản phẩm"
              value={query}
              onChange={(e) => {
                setPage(0);
                setQuery(e.target.value);
              }}
            />
          </div>
          <select
            aria-label="Lọc danh mục"
            value={group}
            onChange={(e) => {
              setPage(0);
              setGroup(e.target.value);
            }}
          >
            <option value="">Tất cả danh mục</option>
            <option value="none">Chưa phân loại</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            aria-label="Lọc tồn kho"
            value={stock}
            onChange={(e) => {
              setPage(0);
              setStock(Number(e.target.value));
            }}
          >
            <option value={-1}>Mọi mức tồn</option>
            {levels.map((l, i) => (
              <option key={l} value={i}>
                {l}
              </option>
            ))}
          </select>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            {[
              "Sản phẩm",
              "Danh mục",
              "Giá bán",
              "Tồn kho",
              "Trạng thái",
              ...(canEdit ? ["Thao tác"] : []),
            ].map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(current * 10, current * 10 + 10).map((p) => (
            <tr key={p.id}>
              <td>
                <div className="product">
                  {p.image_url &&
                  /^(https?:\/\/|data:image\/svg\+xml;base64,)/i.test(
                    p.image_url,
                  ) ? (
                    <img
                      src={p.image_url}
                      referrerPolicy="no-referrer"
                      alt=""
                    />
                  ) : (
                    <Box size={24} />
                  )}
                  <div>
                    <b>{p.name}</b>
                    <small>{p.sku}</small>
                  </div>
                </div>
              </td>
              <td data-label="Danh mục">
                {categories.find((c) => c.id === p.category_id)?.name ||
                  "Chưa phân loại"}
              </td>
              <td data-label="Giá bán">
                {Number(p.price).toLocaleString("vi-VN")} ₫
              </td>
              <td data-label="Tồn kho">
                <span className={"qty q" + level(p.stock)}>{p.stock}</span>
              </td>
              <td data-label="Trạng thái">
                <span className={"pill " + p.status}>
                  {
                    {
                      active: "Đang bán",
                      inactive: "Ngừng bán",
                      archived: "Lưu trữ",
                    }[p.status]
                  }
                </span>
              </td>
              {canEdit && (
                <td>
                  <div className="actions">
                    <button
                      aria-label={"Sửa " + p.name}
                      onClick={() => edit(p)}
                    >
                      <Pencil size={16} />
                    </button>
                    {admin && (
                      <button
                        aria-label={"Xóa " + p.name}
                        onClick={() => remove(p)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <p className="text-center p-8 muted">
          {error
            ? "Chưa tải được danh sách."
            : items.length
              ? "Không có sản phẩm phù hợp với bộ lọc."
              : "Kho chưa có sản phẩm."}
        </p>
      )}
      <footer>
        <span>
          {rows.length ? current * 10 + 1 : 0}–
          {Math.min(current * 10 + 10, rows.length)} / {rows.length} mặt hàng
        </span>
        <button
          aria-label="Trang trước"
          disabled={!current}
          onClick={() => setPage(current - 1)}
        >
          <ChevronLeft size={17} />
        </button>
        {current + 1} / {pages}
        <button
          aria-label="Trang sau"
          disabled={current + 1 >= pages}
          onClick={() => setPage(current + 1)}
        >
          <ChevronRight size={17} />
        </button>
      </footer>
    </section>
  );
}
