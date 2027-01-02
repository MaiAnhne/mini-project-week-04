import { useDebouncedValue } from "@/lib/useDebouncedValue";
import { api } from "@/lib/api";
import { useState, useEffect } from "react";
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
  categories: Category[];
  canEdit: boolean;
  admin: boolean;
  edit: (item: Product) => void;
  remove: (item: Product) => void;
  initialLevel: number;
  error: string;
};
export default function ProductTable({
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
  const [rows, setRows] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(true);
  const [problem, setProblem] = useState("");
  const [retry, setRetry] = useState(0);
  const term = useDebouncedValue(query.trim());
  useEffect(() => {
    // Chờ từ khóa ổn định trước khi gửi truy vấn cho trang vừa chọn.
    if (term !== query.trim()) return;
    const controller = new AbortController();
    const { signal } = controller;
    setBusy(true);
    setProblem("");
    api
      .get<{ items: Product[]; total: number }>("/products/page", {
        signal,
        params: {
          skip: page * 10,
          limit: 10,
          q: term || undefined,
          stock: ["available", "low", "empty"][stock],
          category_id: group && group !== "none" ? group : undefined,
          uncategorized: group === "none" || undefined,
        },
      })
      .then(({ data }) => {
        if (signal.aborted) return;
        setRows(data.items);
        setTotal(data.total);
        // Nếu vừa xóa hàng cuối của trang, quay về trang cuối còn dữ liệu.
        if (page > 0 && !data.items.length)
          setPage(Math.max(0, Math.ceil(data.total / 10) - 1));
      })
      .catch((e) => {
        if (!signal.aborted) {
          setProblem(e.message);
          setRows([]);
          setTotal(0);
        }
      })
      .finally(() => {
        if (!signal.aborted) setBusy(false);
      });
    // Hủy truy vấn cũ khi đổi trang hoặc bộ lọc để tránh ghi đè kết quả mới.
    return () => controller.abort();
  }, [page, group, stock, term, query, retry]);
  const pages = Math.max(1, Math.ceil(total / 10)),
    current = page;
  return (
    <section className="card catalog">
      <div className="toolbar">
        <h2>
          Danh sách sản phẩm <span>{total}</span>
        </h2>
        <div className="filters">
          <div className="search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Tìm tên hoặc SKU"
              aria-label="Tìm sản phẩm"
              maxLength={255}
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
          {rows.map((p) => (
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
      {busy ? (
        <p className="text-center p-4 muted" role="status">
          Đang tải sản phẩm…
        </p>
      ) : problem ? (
        <button onClick={() => setRetry((v) => v + 1)}>
          {problem} Thử lại
        </button>
      ) : (
        !total && (
          <p className="text-center p-8 muted">
            {error || "Không có sản phẩm phù hợp."}
          </p>
        )
      )}
      <footer>
        <span>
          {total ? current * 10 + 1 : 0}–{Math.min(current * 10 + 10, total)} /{" "}
          {total} mặt hàng
        </span>
        <button
          aria-label="Trang trước"
          disabled={busy || !current}
          onClick={() => setPage(current - 1)}
        >
          <ChevronLeft size={17} />
        </button>
        {current + 1} / {pages}
        <button
          aria-label="Trang sau"
          disabled={busy || current + 1 >= pages}
          onClick={() => setPage(current + 1)}
        >
          <ChevronRight size={17} />
        </button>
      </footer>
    </section>
  );
}
