import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

function navClass({ isActive }: { isActive: boolean }): string {
  return `text-sm font-medium transition-colors ${
    isActive ? "text-brand" : "text-ink-soft hover:text-ink"
  }`;
}

export function MainLayout() {
  const { user, isAuthenticated, isAdmin, logout, isLoggingOut } = useAuth();
  const { totalItems, cartPulse } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link to="/" className="font-display text-2xl font-bold text-brand">
            Dapur Neka
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            <NavLink to="/menu" className={navClass}>
              Menu
            </NavLink>
            <NavLink to="/tentang-kami" className={navClass}>
              Tentang Kami
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/orders" className={navClass}>
                Pesanan
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navClass}>
                Admin
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/cart"
              className={`relative rounded-full p-2 text-ink-soft hover:bg-paper hover:text-brand transition-transform ${
                cartPulse ? "animate-bounce" : ""
              }`}
              aria-label="Keranjang"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                <path d="M3 3h2l2.4 12.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.76L20.5 7H6" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="9.5" cy="20" r="1.3" />
                <circle cx="17" cy="20" r="1.3" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-bold text-cream">
                  {totalItems}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="hidden items-center gap-3 md:flex">
                <span className="text-sm text-ink-soft">Halo, {user?.name.split(" ")[0]}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className={`text-sm font-medium transition-colors ${
                    isLoggingOut ? "text-ink-soft/50 cursor-not-allowed" : "text-ink-soft hover:text-brand"
                  }`}
                >
                  {isLoggingOut ? "Keluar..." : "Keluar"}
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-cream hover:bg-brand-dark md:block"
              >
                Masuk
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="rounded-lg p-2 text-ink-soft hover:bg-paper md:hidden"
              aria-label="Buka menu navigasi"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-ink/10 bg-cream px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              <NavLink 
                to="/menu" 
                className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive ? "bg-brand-light/50 text-brand" : "text-ink-soft hover:bg-paper hover:text-ink"
                }`}
                onClick={() => setMenuOpen(false)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                  <path d="M3 3h2l2.4 12.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.76L20.5 7H6" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="9.5" cy="20" r="1.3" />
                  <circle cx="17" cy="20" r="1.3" />
                </svg>
                Menu
              </NavLink>
              <NavLink 
                to="/tentang-kami" 
                className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive ? "bg-brand-light/50 text-brand" : "text-ink-soft hover:bg-paper hover:text-ink"
                }`}
                onClick={() => setMenuOpen(false)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 16v-4M12 8h.01" strokeLinecap="round" />
                </svg>
                Tentang Kami
              </NavLink>
              {isAuthenticated && (
                <NavLink 
                  to="/orders" 
                  className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    isActive ? "bg-brand-light/50 text-brand" : "text-ink-soft hover:bg-paper hover:text-ink"
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Pesanan
                </NavLink>
              )}
              {isAdmin && (
                <NavLink 
                  to="/admin" 
                  className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    isActive ? "bg-brand-light/50 text-brand" : "text-ink-soft hover:bg-paper hover:text-ink"
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                    <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Admin
                </NavLink>
              )}
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    isLoggingOut ? "text-ink-soft/50 cursor-not-allowed" : "text-ink-soft hover:bg-paper hover:text-brand"
                  }`}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {isLoggingOut ? "Keluar..." : "Keluar"}
                </button>
              ) : (
                <NavLink 
                  to="/login" 
                  className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    isActive ? "bg-brand-light/50 text-brand" : "text-ink-soft hover:bg-paper hover:text-ink"
                  }`}
                  onClick={() => setMenuOpen(false)}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Masuk
                </NavLink>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-ink/10 bg-cream">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-ink-soft md:flex-row md:items-center md:justify-between">
          <p className="font-display text-lg font-semibold text-ink">Dapur Neka</p>
          <p>Masakan rumahan dengan cita rasa Nusantara. © {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
