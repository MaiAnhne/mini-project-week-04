import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { User } from "@/types/dto";

export default function Table() {
  const [rows, setRows] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api.get<User[]>("/users/all", { signal, params: { limit: 100 } })
      .then(({ data }) => { if (!signal.aborted) setRows(data); })
      .catch((err) => { if (!signal.aborted) setError(err.message); })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  if (loading) return <div role="status" className="card animate-pulse p-5">Đang tải tài khoản…</div>;
  if (error) return <p role="alert">{error}</p>;
  return (
    <section className="card p-5 min-w-0">
      <h2>Tài khoản người dùng</h2>
      <p className="muted mb-4">Hiển thị tối đa 100 tài khoản đầu tiên.</p>
      <div className="overflow-x-auto">
        <table>
          <thead><tr><th>Tài khoản</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th></tr></thead>
          <tbody>{rows.map((user) => (
            <tr key={user.id}>
              <td>{user.username}</td><td>{user.email}</td><td>{user.role}</td>
              <td>{user.is_active ? "Hoạt động" : "Đã khóa"}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </section>
  );
}
