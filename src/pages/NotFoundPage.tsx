import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-6xl font-bold text-brand">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-ink">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-ink-soft">Halaman yang Anda cari tidak ada atau sudah dipindahkan.</p>
      <Link
        to="/"
        className="mt-8 inline-block rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark"
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}
