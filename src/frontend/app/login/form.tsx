"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
export default function Form({ register = false }: { register?: boolean }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [created, setCreated] = useState(false);
  const signingUp = register && !created;
  const username = useRef<HTMLInputElement>(null);
  useEffect(() => {
    username.current?.focus();
  }, [signingUp]);

  return (
    <form
      className="grid gap-5 p-8 md:p-12"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        try {
          const form = e.currentTarget;
          const data = new FormData(form);
          const username = String(data.get("username")).trim();
          const password = String(data.get("password"));
          if (signingUp) {
            if (password !== data.get("confirm"))
              throw new Error("Mật khẩu nhập lại chưa khớp.");
            // Đếm số byte UTF-8 vì một ký tự có dấu có thể chiếm nhiều byte.
            if (new TextEncoder().encode(password).length > 72)
              throw new Error("Mật khẩu vượt quá 72 byte. Hãy dùng mật khẩu ngắn hơn.");
            await api.post("/register", {
              username, password, email: String(data.get("email")).trim(),
            });
            form.reset();
            setCreated(true);
            setBusy(false);
            return;
          }
          await api.post("/login", { username, password });
          location.replace("/dashboard");
        } catch (err) {
          setError((err as Error).message);
          setBusy(false);
        }
      }}
    >
      <h2 className="text-2xl font-bold">
        {signingUp ? "Tạo tài khoản" : "Đăng nhập"}
      </h2>
      {created && <p role="status">Đăng ký thành công. Hãy đăng nhập để tiếp tục.</p>}
      <label>
        {signingUp ? "Tên đăng nhập" : "Tên đăng nhập hoặc email"}
        <input ref={username} name="username" autoComplete="username" required
          minLength={signingUp ? 3 : 1} maxLength={signingUp ? 50 : 100}
          placeholder={signingUp ? "3–50 ký tự, chữ, số, _ hoặc -" : undefined}
        />
      </label>
      {signingUp && (
        <label>
          Email
          <input type="email" name="email" autoComplete="email" maxLength={100} required />
        </label>
      )}
      <label>
        Mật khẩu
        <input
          type="password"
          name="password"
          autoComplete={signingUp ? "new-password" : "current-password"}
          minLength={signingUp ? 6 : 1}
          placeholder={signingUp ? "Ít nhất 6 ký tự" : undefined}
          required
        />
      </label>
      {signingUp && (
        <label>
          Nhập lại mật khẩu
          <input type="password" name="confirm" autoComplete="new-password" required />
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>
        {busy ? "Đang xử lý…" : signingUp ? "Đăng ký →" : "Đăng nhập →"}
      </button>
      {!created && (
        <p className="text-center">
          {signingUp ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
          <Link className="font-semibold text-emerald-800 underline underline-offset-4"
            href={signingUp ? "/login" : "/register"}>
            {signingUp ? "Đăng nhập" : "Đăng ký"}
          </Link>
        </p>
      )}
    </form>
  );
}
