"use client";

import { useEffect, useState } from "react";

// Chỉ dùng định nghĩa cố định, không đưa dữ liệu tài khoản vào mã Mermaid.
const flows = [
  {
    title: "Xác thực",
    heading: "Từ đăng nhập đến dashboard",
    detail: "FastAPI cấp JWT. Next.js giữ token trong cookie HttpOnly và xác minh tài khoản trước khi trả trang.",
    graph: `flowchart TD
      A[Form đăng nhập] -->|POST /api/login| B[Next.js]
      B -->|POST /login| C[FastAPI]
      C -->|JWT| D[Next.js đặt cookie HttpOnly]
      D --> E[Dashboard SSR]
      E -->|GET /users/me · Bearer JWT| F{Phiên hợp lệ?}
      F -->|Có| G[Hiển thị dashboard]
      F -->|Không| A`,
  },
  {
    title: "Tồn kho",
    heading: "Từ kho hàng đến biểu đồ",
    detail: "Biểu đồ dùng số liệu toàn kho. Khi lọc hoặc chuyển trang, chỉ danh sách sản phẩm thay đổi.",
    graph: `flowchart TD
      A[Dashboard · Axios] --> B[Next.js /api]
      B -->|Bearer JWT| C[FastAPI]
      C -->|GET /products/overview| D[(MySQL)]
      C -->|GET /products/page| D
      D -->|Tổng hợp| E[Biểu đồ Recharts]
      D -->|Phân trang| F[Bảng sản phẩm]`,
  },
  {
    title: "Đồng bộ",
    heading: "Bộ nhớ đệm và bản sao",
    detail: "Redis lưu danh sách đầy đủ của GET /products trong 30 giây. Tác vụ hằng ngày sao chép dữ liệu từ MySQL sang MongoDB và ghi lịch sử.",
    graph: `flowchart TD
      A[GET /products] --> B{Có trong Redis?}
      B -->|Có| C[Trả danh sách]
      B -->|Không| D[(MySQL)]
      D --> E[Lưu Redis · 30 giây]
      E --> C
      F[Thêm, sửa, xóa] --> D
      F --> G[Xóa cache]
      D -->|Hằng ngày| H[(MongoDB)]
      H --> I[sync_logs]`,
  },
];

export default function Flow({ dark }: { dark: boolean }) {
  const [index, select] = useState(0);
  const [retry, refresh] = useState(0);
  const [svg, setSvg] = useState("");
  const [failed, setFailed] = useState(false);
  const flow = flows[index];

  useEffect(() => {
    let stopped = false;
    setSvg("");
    setFailed(false);
    async function draw() {
      // Chỉ tải Mermaid khi mở mục Luồng dữ liệu.
      const { default: mermaid } = await import("mermaid");
      if (stopped) return;
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: dark ? "dark" : "forest",
        flowchart: { nodeSpacing: 14, rankSpacing: 30 },
      });
      const result = await mermaid.render("marketFlow" + Date.now(), flow.graph);
      // Khi chuyển mục nhanh, sơ đồ cũ có thể hoàn thành sau sơ đồ mới.
      if (!stopped) setSvg(result.svg);
    }
    draw().catch(() => {
      if (!stopped) setFailed(true);
    });
    return () => { stopped = true; };
  }, [dark, flow, retry]);

  return (
    <section className="card p-4 md:p-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Chọn luồng">
        {flows.map(({ title }, i) => (
          <button key={title} aria-pressed={index === i}
            className={index === i ? "primary" : ""}
            onClick={() => select(i)}>{title}</button>
        ))}
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_2fr]">
        <div>
          <h2>{flow.heading}</h2>
          <p className="muted mt-2">{flow.detail}</p>
        </div>
        <div className="flex min-w-0 justify-center overflow-auto rounded-xl bg-[var(--bg)] p-3">
          {failed ? (
            <div role="alert">Không thể vẽ sơ đồ.
              <button onClick={() => refresh(n => n + 1)}>Thử lại</button>
            </div>
          ) : svg ? (
            <div role="img" aria-label={flow.heading} className="w-full [&_svg]:mx-auto"
              dangerouslySetInnerHTML={{ __html: svg }} />
          ) : <p role="status">Đang vẽ sơ đồ…</p>}
        </div>
      </div>
    </section>
  );
}
