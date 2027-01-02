import "@/styles/globals.css";
export const metadata = { title: "Lá • Quản lý cửa hàng" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
