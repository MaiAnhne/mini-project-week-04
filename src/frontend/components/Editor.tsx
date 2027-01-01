import { useRef, useEffect, useState } from "react";
import type { Product, Category } from "@/types/dto";
import { api } from "@/lib/api";
export default function Editor({
  item,
  categories,
  onCategoryCreated,
  close,
  saved,
}: {
  item: Product | null;
  categories: Category[];
  onCategoryCreated: (category: Category) => void;
  close: () => void;
  saved: (p: Product) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [categoryId, setCategoryId] = useState(String(item?.category_id ?? ""));
  const [newName, setNewName] = useState("");
  const adding = categoryId === "new";

  // Tạo danh mục ngay trong biểu mẫu để giữ lại thông tin sản phẩm đang nhập.
  async function createCategory() {
    const name = newName.trim();
    const slug = name.toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!slug) {
      setError("Hãy nhập tên danh mục có chữ hoặc số.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post<Category>("/categories", { name, slug });
      onCategoryCreated(data);
      setCategoryId(String(data.id));
      setNewName("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialog} aria-labelledby="product-title"
      className="card p-6 w-[min(94vw,560px)]"
      onCancel={close}
    >
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          // Tránh gửi trùng hoặc lưu sản phẩm khi danh mục mới chưa được tạo xong.
          if (busy || adding) return;
          const form = new FormData(e.currentTarget);
          const get = (k: string) => String(form.get(k) || "").trim();
          const payload = {
            name: get("name"),
            sku: get("sku"),
            slug: get("slug") || get("sku").toLowerCase().replace(/\s+/g, "-"),
            stock: Number(get("stock")),
            price: get("price"),
            status: get("status"),
            category_id: Number(get("category")) || null,
            cost_price: get("cost") || null,
            description: get("description") || null,
            image_url: get("image") || null,
            attributes: item?.attributes ?? null,
          };
          setBusy(true);
          try {
            const { data } = item
              ? await api.put<Product>("/products/" + item.id, payload)
              : await api.post<Product>("/products", payload);
            saved(data);
          } catch (err) {
            setError((err as Error).message);
            setBusy(false);
          }
        }}
      >
        <h2 id="product-title">{item ? "Sửa sản phẩm" : "Thêm sản phẩm"}</h2>
        <div className="grid sm:grid-cols-2 gap-3 my-5">
          <label>
            Tên sản phẩm
            <input
              name="name"
              required
              maxLength={255}
              defaultValue={item?.name}
            />
          </label>
          <label>
            SKU
            <input
              name="sku"
              required
              maxLength={100}
              defaultValue={item?.sku}
            />
          </label>
          <label>
            Giá bán (₫)
            <input
              type="number"
              min="0"
              step="0.01"
              name="price"
              required
              defaultValue={item?.price}
            />
          </label>
          <label>
            Tồn kho
            <input
              type="number"
              min="0"
              name="stock"
              required
              defaultValue={item?.stock ?? 0}
            />
          </label>
          <label>
            Danh mục
            <select name="category" value={categoryId} disabled={busy}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setError("");
              }}
            >
              <option value="">Chưa phân loại</option>
              {categories.map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                </option>
              ))}
              <option value="new">+ Tạo danh mục mới</option>
            </select>
          </label>
          <label>
            Trạng thái
            <select name="status" defaultValue={item?.status}>
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
              <option value="archived">Lưu trữ</option>
            </select>
          </label>
          {adding && (
            <div className="sm:col-span-2 flex flex-wrap items-end gap-3">
              <label className="flex-1 min-w-0">
                Tên danh mục mới
                <input autoFocus maxLength={150} placeholder="Ví dụ: Hải sản"
                  value={newName} disabled={busy}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      void createCategory();
                    }
                  }}
                />
              </label>
              <button type="button" className="primary" disabled={busy || !newName.trim()}
                onClick={createCategory}>
                {busy ? "Đang tạo…" : "Tạo và chọn"}
              </button>
            </div>
          )}
          <label>
            Đường dẫn
            <input
              name="slug"
              placeholder="Tự tạo từ SKU"
              defaultValue={item?.slug}
            />
          </label>
          <label>
            Giá vốn (₫)
            <input
              name="cost"
              type="number"
              min="0"
              step=".01"
              defaultValue={item?.cost_price ?? ""}
            />
          </label>
          <label>
            URL ảnh
            <input name="image" defaultValue={item?.image_url ?? ""} />
          </label>
          <label>
            Mô tả
            <input name="description" defaultValue={item?.description ?? ""} />
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="flex justify-end gap-4">
          <button type="button" onClick={close} disabled={busy}>
            Hủy
          </button>
          <button className="primary" disabled={busy || adding}>
            Lưu
          </button>
        </div>
      </form>
    </dialog>
  );
}
