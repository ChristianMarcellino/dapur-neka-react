import { Link, useSearchParams } from "react-router-dom";

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order");

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl">
        ✓
      </div>
      <h1 className="mt-6 font-display text-3xl font-bold text-ink">Pembayaran Diterima</h1>
      <p className="mt-3 text-ink-soft">
        Terima kasih! Pembayaran Anda sedang diverifikasi. Status pesanan akan diperbarui secara
        otomatis setelah verifikasi selesai.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {orderId && (
          <Link
            to={`/orders/${orderId}`}
            className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark"
          >
            Lihat Pesanan
          </Link>
        )}
        <Link
          to="/menu"
          className="rounded-lg border border-ink/15 px-6 py-2.5 text-sm font-semibold text-ink hover:border-brand hover:text-brand"
        >
          Kembali ke Menu
        </Link>
      </div>
    </div>
  );
}
