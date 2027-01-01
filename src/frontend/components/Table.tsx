"use client";
import { useVirtualizer } from "@tanstack/react-virtual";
import { memo, useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Search, UsersRound, RotateCcw } from "lucide-react";
import { api } from "@/lib/api";
import { useDebouncedValue } from "@/lib/useDebouncedValue";
import type { User } from "@/types/dto";

const PAGE_SIZE = 20;
const roles: Record<string, string> = {
  admin: "Quản trị viên",
  staff: "Nhân viên",
  customer: "Khách hàng",
  user: "Người dùng",
};
type Filters = { q: string; role: string; active: string };
// Giữ lại hàng đã hiển thị khi nối trang mới nếu dữ liệu tài khoản không đổi.
const Account = memo(function Account({ user: u }: { user: User }) {
  const title = u.full_name || u.username;
  return (
    <>
      <div role="cell" className="identity">
        <span aria-hidden="true">{title.slice(0, 1).toUpperCase()}</span>
        <div>
          <b title={title}>{title}</b>
          <small>@{u.username}</small>
        </div>
      </div>
      <span role="cell" className="userEmail" title={u.email}>
        {u.email}
      </span>
      <span role="cell" className="userRole">
        {roles[u.role] || u.role}
      </span>
      <span role="cell">
        <span className={"pill " + (u.is_active ? "active" : "inactive")}>
          {u.is_active ? "Hoạt động" : "Đã khóa"}
        </span>
      </span>
    </>
  );
});

function Results({ filters }: { filters: Filters }) {
  const [rows, setRows] = useState<User[]>([]);
  const [more, setMore] = useState(true);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [offset, setOffset] = useState(0);
  const [retry, setRetry] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const screen = window.matchMedia("(max-width: 799px)");
    const update = () => setCompact(screen.matches);
    update();
    screen.addEventListener("change", update);
    return () => screen.removeEventListener("change", update);
  }, []);
  const height = compact ? 132 : 72;
  // Chỉ dựng các hàng trong vùng nhìn thấy và một số hàng đệm để cuộn mượt.
  const virtual = useVirtualizer({
    count: rows.length,
    getScrollElement: () => box.current,
    estimateSize: () => height,
    overscan: 4,
    getItemKey: useCallback((index: number) => rows[index].id, [rows]),
  });
  useEffect(() => {
    virtual.measure();
  }, [height, virtual]);
  const visible = virtual.getVirtualItems();
  // Yêu cầu trang kế tiếp khi vùng dựng hàng tiến gần cuối danh sách.
  const nearEnd = (visible.at(-1)?.index ?? -1) >= rows.length - 3;
  // Không hủy yêu cầu đang tải nếu người dùng chỉ cuộn ngược lên.
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setBusy(true);
    setError("");
    api
      .get<User[]>("/users/all", {
        signal,
        params: {
          skip: offset,
          limit: PAGE_SIZE,
          q: filters.q || undefined,
          role: filters.role || undefined,
          active: filters.active || undefined,
        },
      })
      .then(({ data }) => {
        if (signal.aborted) return;
        setRows((prev) => prev.concat(data));
        setMore(data.length === PAGE_SIZE);
      })
      .catch((e) => {
        if (!signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [offset, retry, filters]);
  const next = useCallback(() => {
    // Chỉ tăng vị trí đọc sau khi trang trước đã bổ sung hàng, tránh tải trùng.
    if (more && !busy && !error && rows.length > offset) setOffset(rows.length);
  }, [more, busy, error, rows.length, offset]);
  useEffect(() => {
    if (nearEnd) next();
  }, [nearEnd, next]);
  return (
    <>
      <div className="directoryInfo" aria-live="polite">
        <UsersRound size={16} /> Đã tải {rows.length} tài khoản
        {busy && <span>Đang tải…</span>}
      </div>
      <div role="table" aria-label="Danh sách người dùng" aria-busy={busy}>
        <div role="row" className="accountGrid columnTitles">
          {["Tài khoản", "Email", "Vai trò", "Trạng thái"].map((t) => (
            <span role="columnheader" key={t}>
              {t}
            </span>
          ))}
        </div>
        <div
          ref={box}
          className="accountScroll"
          tabIndex={0}
          role="rowgroup"
          aria-label="Cuộn để xem thêm tài khoản"
        >
          <div className="relative" style={{ height: virtual.getTotalSize() }}>
            {visible.map((v) => (
              <div
                key={rows[v.index].id}
                role="row"
                aria-rowindex={v.index + 2}
                className="accountGrid userEntry"
                style={{ height, transform: "translateY(" + v.start + "px)" }}
              >
                <Account user={rows[v.index]} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="directoryFoot">
        {error ? (
          <div role="alert">
            {error}
            <button onClick={() => setRetry((n) => n + 1)}>
              <RotateCcw size={15} />
              Thử lại
            </button>
          </div>
        ) : busy ? (
          <span role="status">Đang tải danh sách…</span>
        ) : !rows.length ? (
          "Không tìm thấy tài khoản phù hợp."
        ) : more ? (
          <button onClick={next}>Tải thêm</button>
        ) : (
          "Đã hiển thị hết danh sách."
        )}
      </div>
    </>
  );
}

export default function Table() {
  const [query, setQuery] = useState(""),
    [role, setRole] = useState(""),
    [active, setActive] = useState("");
  const q = useDebouncedValue(query.trim());
  // Giữ ổn định đối tượng bộ lọc để thao tác nhập chưa hoàn tất không kích hoạt lại truy vấn.
  const filters = useMemo(() => ({ q, role, active }), [q, role, active]);
  return (
    <section className="card directory">
      <div className="toolbar">
        <h2>Danh sách tài khoản</h2>
        <div className="filters">
          <div className="search">
            <Search size={16} />
            <input
              type="search"
              aria-label="Tìm người dùng"
              placeholder="Tìm tên hoặc email"
              maxLength={100}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            aria-label="Lọc vai trò"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="">Tất cả vai trò</option>
            {Object.entries(roles).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <select
            aria-label="Lọc trạng thái"
            value={active}
            onChange={(e) => setActive(e.target.value)}
          >
            <option value="">Mọi trạng thái</option>
            <option value="true">Hoạt động</option>
            <option value="false">Đã khóa</option>
          </select>
        </div>
      </div>
      {/* Đổi bộ lọc sẽ hủy yêu cầu cũ, xóa các hàng cũ và đặt lại vị trí cuộn. */}
      <Results key={JSON.stringify(filters)} filters={filters} />
    </section>
  );
}
