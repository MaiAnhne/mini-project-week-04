import { NextRequest, NextResponse } from "next/server";
import { backend } from "@/lib/auth";

async function handle(req: NextRequest) {
  const path = req.nextUrl.pathname.slice(4);
  const method = req.method;
  if (method !== "GET" && req.headers.get("x-dashboard") !== "1")
    return new Response(null, { status: 403 });
  const login = path === "/login" && method === "POST";
  const logout = path === "/logout" && method === "POST";
  // Chỉ chuyển tiếp những đường dẫn và phương thức giao diện cần dùng.
  const allowed =
    (path === "/register" && method === "POST") ||
    (path === "/products" && ["GET", "POST"].includes(method)) ||
    (/^\/products\/\d+$/.test(path) &&
      ["PUT", "DELETE", "GET"].includes(method)) ||
    (path === "/categories" && ["GET", "POST"].includes(method)) ||
    (["/users/all", "/products/page", "/products/overview"].includes(path) &&
      method === "GET");
  if (!allowed && !login && !logout) return new Response(null, { status: 404 });
  try {
    const payload = logout
      ? { refresh_token: req.cookies.get("refresh")?.value }
      : ["POST", "PUT"].includes(method)
        ? await req.json()
        : undefined;
    const res = await backend(
      path +
        (["/users/all", "/products/page"].includes(path)
          ? req.nextUrl.search
          : ""),
      method,
      payload,
    );
    // Lưu token vào cookie HttpOnly để mã giao diện không phải đọc JWT.
    if (login && res.ok) {
      const data = await res.json();
      const out = NextResponse.json({ ok: true });
      const options = {
        httpOnly: true,
        secure: req.nextUrl.protocol === "https:",
        sameSite: "lax" as const,
      };
      out.cookies.set("access", data.access_token, {
        ...options,
        path: "/",
        maxAge: data.expires_in,
      });
      out.cookies.set("refresh", data.refresh_token, {
        ...options,
        path: "/api/logout",
        maxAge: data.expires_in,
      });
      return out;
    }
    const out = new NextResponse(res.body, {
      status: res.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
    // Xóa cookie khi đăng xuất hoặc khi FastAPI từ chối phiên hiện tại.
    if (logout || res.status === 401) {
      out.cookies.delete("access");
      out.cookies.set("refresh", "", { path: "/api/logout", maxAge: 0 });
    }
    return out;
  } catch {
    return NextResponse.json(
      { detail: "FastAPI không phản hồi" },
      { status: 502 },
    );
  }
}
export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
