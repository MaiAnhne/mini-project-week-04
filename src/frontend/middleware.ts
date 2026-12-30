import { NextRequest, NextResponse } from "next/server";
// Chuyển khách chưa có cookie về trang đăng nhập. FastAPI xác minh token khi tải trang.
export function middleware(req: NextRequest) {
  if (!req.cookies.has("access"))
    return NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*"] };
