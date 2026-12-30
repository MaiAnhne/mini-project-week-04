import { redirect } from "next/navigation";
import { backend } from "@/lib/auth";
import Profile from "./Profile";
import Dashboard from "./Dashboard";
import type { User } from "@/types/dto";
export default async function Page() {
  // Xác minh phiên trước khi hiển thị dữ liệu của tài khoản.
  const res = await backend("/users/me").catch(() => null);
  if (!res || res.status >= 500)
    return (
      <p className="p-8">
        Không thể kết nối FastAPI. <a href="/dashboard">Thử lại</a>
      </p>
    );
  if (!res.ok) redirect("/login");
  const user: User = await res.json();
  if (process.env.WEEK01_AUTH_ONLY !== "false") return <Profile user={user} />;
  return <Dashboard user={user} />;
}
