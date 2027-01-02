"use client";
import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { Boxes, Box, PackageX, Plus, RefreshCw } from "lucide-react";
import MarketShell, { sections } from "./components/MarketShell";
import ProductTable from "./components/ProductTable";

import { api } from "@/lib/api";
import type { Category, Product, User, Inventory } from "@/types/dto";
import SummaryCard from "./components/SummaryCard";
import Editor from "./components/Editor";
import Table from "./components/Table";
import Loading from "./loading";
// Tách biểu đồ và sơ đồ thành các gói tải riêng khi mở mục tương ứng.
const Chart = dynamic(() => import("./components/Chart"), {
  ssr: false,
  loading: () => (
    <div
      className="card h-80 animate-pulse"
      aria-label="Đang tải"
      role="status"
    />
  ),
});
const Flow = dynamic(() => import("./components/Flow"), {
  ssr: false,
  loading: () => (
    <div
      className="card h-80 animate-pulse"
      aria-label="Đang tải"
      role="status"
    />
  ),
});
export default function Dashboard({ user }: { user: User }) {
  const [dark, setDark] = useState(false),
    [tab, setTab] = useState(0),
    [filter, setFilter] = useState(-1),
    [revision, setRevision] = useState(0);
  const [stats, setStats] = useState<Inventory>({
      total: 0,
      stock: 0,
      empty: 0,
      low: 0,
      top: [],
    }),
    [categories, setCategories] = useState<Category[]>([]);
  const [busy, setBusy] = useState(true),
    [error, setError] = useState("");
  // undefined đóng biểu mẫu, null tạo mới, còn đối tượng sản phẩm dùng để chỉnh sửa.
  const [editing, edit] = useState<Product | null | undefined>();
  const admin = user.role === "admin",
    canEdit = admin || user.role === "staff";
  const load = useCallback(async (signal?: AbortSignal, reloadCategories = true) => {
    setBusy(true);
    setError("");
    try {
      // Tải song song thống kê toàn kho và danh mục vì hai truy vấn độc lập.
      const [products, groups] = await Promise.all([
        api.get<Inventory>("/products/overview", { signal }),
        // Thêm, sửa, xóa sản phẩm không làm thay đổi danh mục đã tải.
        reloadCategories ? api.get<Category[]>("/categories", { signal }) : null,
      ]);
      if (!signal?.aborted) {
        setStats(products.data);
        if (groups) setCategories(groups.data);
      }
    } catch (e) {
      if (!signal?.aborted) setError((e as Error).message);
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }, []);
  useEffect(() => {
    setDark(localStorage.theme === "dark");
    const controller = new AbortController();
    const timer = setTimeout(() => load(controller.signal), 0);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load]);
  const showStock = useCallback((i: number) => {
    setFilter(i);
    setTab(1);
  }, []);
  const remove = async (p: Product) => {
    if (!confirm("Xóa " + p.name + "?")) return;
    try {
      await api.delete("/products/" + p.id);
      // Sau khi xóa, lấy lại số liệu từ máy chủ để cập nhật cả thống kê tồn kho.
      await load(undefined, false);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <MarketShell
      user={user}
      tab={tab}
      dark={dark}
      select={(i) => {
        setTab(i);
        setFilter(-1);
      }}
      toggle={() => {
        localStorage.theme = dark ? "light" : "dark";
        setDark(!dark);
      }}
      logout={async () => {
        try {
          await api.post("/logout");
          location.replace("/login");
        } catch (e) {
          setError((e as Error).message);
        }
      }}
    >
      <div className="pageTitle">
        <div className="mr-auto">
          <h1>{tab === 0 ? "Tổng quan kho hàng" : sections[tab].label}</h1>
          <p className="muted">
            {new Date().toLocaleDateString("vi-VN", {
              timeZone: "Asia/Ho_Chi_Minh",
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        {tab < 2 && (
          <>
            <button disabled={busy} aria-label="Tải lại" onClick={() => load()}>
              <RefreshCw size={18} />
            </button>
            {canEdit && (
              <button
                disabled={busy || !!error}
                className="primary"
                onClick={() => edit(null)}
              >
                <Plus size={18} />
                Thêm sản phẩm
              </button>
            )}
          </>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {tab === 2 ? (
        <Table />
      ) : tab === 3 ? (
        <Flow dark={dark} />
      ) : busy ? (
        <Loading />
      ) : (
        <>
          {tab === 0 && (
            <>
              <div className="metrics">
                <SummaryCard
                  label="Mặt hàng"
                  tone="forest"
                  note={categories.length + " danh mục"}
                  value={String(stats.total)}
                  icon={Box}
                />
                <SummaryCard
                  label="Tổng tồn kho"
                  tone="mint"
                  note="Đơn vị sản phẩm"
                  value={stats.stock.toLocaleString("vi-VN")}
                  icon={Boxes}
                />
                <SummaryCard
                  label="Hết hàng"
                  tone="peach"
                  note={stats.low + " mặt hàng sắp hết"}
                  value={String(stats.empty)}
                  icon={PackageX}
                />
              </div>
              <Chart stats={stats} filter={showStock} />
            </>
          )}
          <ProductTable
            key={tab + "-" + filter + "-" + revision}
            initialLevel={filter}
            {...{ categories, canEdit, admin, edit, remove, error }}
          />
        </>
      )}
      {editing !== undefined && (
        <Editor
          item={editing}
          categories={categories}
          onCategoryCreated={(category) =>
            setCategories((prev) =>
              [...prev, category].sort((a, b) =>
                a.name.localeCompare(b.name, "vi"),
              ),
            )
          }
          close={() => edit(undefined)}
          saved={() => {
            void load(undefined, false);
            edit(undefined);
            setFilter(-1);
            setRevision((n) => n + 1);
          }}
        />
      )}
    </MarketShell>
  );
}
