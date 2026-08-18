import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

function navClass({ isActive }: { isActive: boolean }): string {
  return `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? "bg-brand-light text-brand" : "text-ink-soft hover:bg-paper hover:text-ink"
  }`;
}

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-ink/10 bg-cream">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex items-center gap-6">
            <Link to="/" className="font-display text-xl font-bold text-brand">
              Dapur Neka
            </Link>
            <span className="rounded-full bg-olive-light px-3 py-1 text-xs font-semibold text-olive">
              Admin
            </span>
          </div>
          <nav className="flex items-center gap-1">
            <NavLink to="/admin" end className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/admin/products" className={navClass}>
              Produk
            </NavLink>
            <NavLink to="/admin/orders" className={navClass}>
              Pesanan
            </NavLink>
          </nav>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-ink-soft sm:block">{user?.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-medium text-ink-soft hover:text-brand"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
