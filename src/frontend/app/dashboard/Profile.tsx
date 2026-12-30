import { Sprout } from "lucide-react";
import type { User } from "@/types/dto";
import LogoutButton from "@/components/LogoutButton";

export default function Profile({ user }: { user: User }) {
  return (
    <main className="min-h-screen grid place-items-center p-5">
      <section className="card w-full max-w-lg overflow-hidden">
        <header className="bg-emerald-950 text-white p-8">
          <div className="brand"><Sprout /> Lá Market</div>
          <h1 className="mt-8 text-3xl font-bold break-words">
            Xin chào, {user.full_name || user.username}
          </h1>
        </header>
        <div className="p-8 grid gap-6">
          <h2 className="text-xl font-bold">Hồ sơ tài khoản</h2>
          <dl className="divide-y divide-emerald-100">
            {[
              ["Tên đăng nhập", user.username],
              ["Email", user.email],
              ["Vai trò", user.role === "admin" ? "Quản trị viên" : "Người dùng"],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-wrap justify-between gap-2 py-3">
                <dt className="text-emerald-800">{label}</dt>
                <dd className="font-semibold break-all">{value}</dd>
              </div>
            ))}
          </dl>
          <LogoutButton />
        </div>
      </section>
    </main>
  );
}
