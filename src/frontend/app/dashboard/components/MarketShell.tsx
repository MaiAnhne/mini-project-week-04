import { useRef, type ReactNode } from "react";
import {
  Box,
  Users,
  Workflow,
  LayoutDashboard,
  Sprout,
  Menu,
  X,
  Moon,
  Sun,
  LogOut,
  ChevronRight,
  Store,
} from "lucide-react";
import type { User } from "@/types/dto";
// Dùng chung danh sách mục cho thanh bên và trình đơn trên điện thoại.
export const sections = [
  { label: "Tổng quan", icon: LayoutDashboard },
  { label: "Sản phẩm", icon: Box },
  { label: "Người dùng", icon: Users },
  { label: "Luồng dữ liệu", icon: Workflow },
];
type Props = {
  user: User;
  tab: number;
  select: (i: number) => void;
  dark: boolean;
  toggle: () => void;
  logout: () => void;
  children: ReactNode;
};
function Sidebar({
  user,
  tab,
  select,
  close,
}: Pick<Props, "user" | "tab" | "select"> & { close?: () => void }) {
  return (
    <aside className="rail">
      <div className="brand">
        <Sprout />
        Lá Market
        {close && (
          <button aria-label="Đóng menu" className="ml-auto" onClick={close}>
            <X size={18} />
          </button>
        )}
      </div>
      <p className="sectionLabel">Không gian làm việc</p>
      <nav aria-label="Điều hướng chính">
        {sections.map(({ icon: Icon, label }, i) =>
          i === 2 && user.role !== "admin" ? null : (
            <button
              key={label}
              aria-current={tab === i ? "page" : undefined}
              onClick={() => {
                select(i);
                close?.();
              }}
            >
              <Icon size={19} />
              {label}
            </button>
          ),
        )}
      </nav>
      <svg className="botanical" viewBox="0 0 240 224" aria-hidden="true">
        <circle cx="171" cy="87" r="47" fill="#e0fa85" />
        <path d="M0 74 Q90 67 240 207V224H0" fill="#347965" />
        <path d="M0 202 Q148 80 240 107V224H0" fill="#75b788" />
        <path d="M0 124 Q132 131 240 224H0" fill="#215948" />
        <g fill="none" stroke="#b6ee91" strokeWidth="1.1">
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d={`M${i * 22 - 45} 230 Q${i * 19 + 8} 171 260 ${115 + i * 9}`}
            />
          ))}
        </g>
        <path d="M0 213 Q60 151 240 194V224H0" fill="#14463c" />
        <g fill="#a4db8f">
          <path d="M61 186Q5 154 25 91Q73 117 61 186M62 184Q70 125 118 118Q105 170 62 184M63 158Q40 86 85 53Q103 110 63 158" />
        </g>
        <path
          d="M61 215Q62 123 82 70M61 185L33 112M62 184L104 131"
          fill="none"
          stroke="#24614c"
          strokeWidth="2"
        />
      </svg>
    </aside>
  );
}
export default function MarketShell({
  user,
  tab,
  select,
  dark,
  toggle,
  logout,
  children,
}: Props) {
  const drawer = useRef<HTMLDialogElement>(null);
  const name = user.full_name || user.username;
  return (
    <div className={dark ? "dark" : ""}>
      <div className="shell">
        <div className="desktopRail">
          <Sidebar {...{ user, tab, select }} />
        </div>
        <dialog
          className="drawer"
          ref={drawer}
          onClick={(e) => {
            if (e.target === drawer.current) drawer.current.close();
          }}
          aria-label="Menu"
        >
          <Sidebar
            {...{ user, tab, select }}
            close={() => drawer.current?.close()}
          />
        </dialog>
        <div className="min-w-0">
          <header className="topbar">
            <button
              className="openMenu"
              aria-label="Mở menu"
              onClick={() => drawer.current?.showModal()}
            >
              <Menu size={20} />
            </button>
            <div className="crumb">
              <Store size={17} />
              Lá Market
              <ChevronRight size={14} />
              <b>{sections[tab].label}</b>
            </div>
            <button
              className="ml-auto"
              aria-label="Đổi giao diện"
              aria-pressed={dark}
              onClick={toggle}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <div className="account">
              <span>
                {name
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((s) => s[0])
                  .join("")
                  .toUpperCase()}
              </span>
              <div>
                <b>{name}</b>
                <small>
                  {user.role === "admin"
                    ? "Quản trị viên"
                    : user.role === "staff"
                      ? "Nhân viên"
                      : "Khách hàng"}
                </small>
              </div>
            </div>
            <button aria-label="Đăng xuất" title="Đăng xuất" onClick={logout}>
              <LogOut size={18} />
            </button>
          </header>
          <main className="workspace">{children}</main>
        </div>
      </div>
    </div>
  );
}
