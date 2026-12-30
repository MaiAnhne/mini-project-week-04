import "@/styles/globals.css";
export const metadata = { title: "Lá • Tài khoản" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
