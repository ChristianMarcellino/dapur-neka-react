import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="mb-6 flex justify-center">
        <div className="relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-24 w-24 rounded-full bg-brand-light/30 animate-ping" />
          </div>
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-brand-light/50">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-12 w-12 text-brand">
              <path d="M3 3h2l2.4 12.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.76L20.5 7H6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="9.5" cy="20" r="1.3" />
              <circle cx="17" cy="20" r="1.3" />
            </svg>
          </div>
        </div>
      </div>
      <p className="font-display text-6xl font-bold text-brand">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-ink">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-ink-soft">Halaman yang Anda cari tidak ada atau sudah dipindahkan.</p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          to="/"
          className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark"
        >
          Kembali ke Beranda
        </Link>
        <Link
          to="/menu"
          className="rounded-lg border border-ink/15 px-6 py-2.5 text-sm font-semibold text-ink hover:border-brand hover:text-brand"
        >
          Lihat Menu
        </Link>
      </div>
    </div>
  );
}
