import "server-only";
import { cookies } from "next/headers";
export const base = (
  process.env.API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");
export async function backend(path: string, method = "GET", body?: unknown) {
  // Đọc JWT trên máy chủ để trình duyệt không cần truy cập giá trị cookie.
  const token = (await cookies()).get("access")?.value;
  return fetch(base + path, {
    method,
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
