import Form from "@/app/login/form";
import { Sprout } from "lucide-react";
// Dùng chung khung giao diện cho đăng nhập và đăng ký, chọn chế độ qua register.
export default function AuthPanel({ register = false }: { register?: boolean }) {
  return (
    <main className="min-h-screen grid place-items-center p-5">
      <section className="login card grid md:grid-cols-2 overflow-hidden">
        <div className="bg-emerald-950 text-white p-10 flex flex-col justify-between gap-10 relative overflow-hidden">
          <div className="brand">
            <Sprout /> Lá Market
          </div>
          <h1 className="text-4xl font-bold tracking-tight z-10">
            {process.env.WEEK01_AUTH_ONLY === "true" ? "Tài khoản của bạn" : "Quản lý cửa hàng"}
          </h1>
          <div aria-hidden className="leaves">
            <i />
            <i />
            <i />
          </div>
        </div>
        <Form register={register} />
      </section>
    </main>
  );
}
