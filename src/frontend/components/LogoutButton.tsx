"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export default function LogoutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setBusy(true);
    setError("");
    try {
      // Chờ máy chủ xử lý phiên trước khi chuyển về trang đăng nhập.
      await api.post("/logout");
      location.replace("/login");
    } catch (error) {
      setError((error as Error).message);
      setBusy(false);
    }
  }

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <button className="primary justify-center" disabled={busy} onClick={logout}>
        {busy ? "Đang đăng xuất…" : "Đăng xuất"}
      </button>
    </>
  );
}
