import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { Order } from "../types";
import { fetchOrder } from "../services/orders";
import { formatDate, formatRupiah } from "../utils/format";
import { generateOrderPDF } from "../utils/pdf";
import { ErrorState, Spinner, StatusBadge, Button } from "../components/ui";
import { clearProductsCache } from "./MenuPage";

export function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order");
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrder = useCallback(async () => {
    if (!orderId) return;

    try {
      const data = await fetchOrder(Number(orderId));
      setOrder(data);
      setError(null);
    } catch {
      setError("Gagal memuat pesanan.");
    }
  }, [orderId]);

  useEffect(() => {
    if (!orderId) {
      setError("ID pesanan tidak ditemukan.");
      setIsLoading(false);
      return;
    }

    const loadOrderWithLoading = async () => {
      setIsLoading(true);
      await loadOrder();
      setIsLoading(false);
    };

    loadOrderWithLoading();
  }, [orderId, loadOrder]);

  useEffect(() => {
    if (!order) return;
    const needsRefresh = order.status === "pending" || order.status === "partially_paid";
    if (!needsRefresh) {
      // Clear cache when payment is successful
      clearProductsCache();
      return;
    }

    const interval = setInterval(() => {
      loadOrder();
    }, 3000);

    return () => clearInterval(interval);
  }, [order, loadOrder]);

  if (isLoading) return <Spinner />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl">
        ✓
      </div>
      <h1 className="mt-6 font-display text-3xl font-bold text-ink">Pembayaran Diterima</h1>
      {order && (
        <>
          <p className="mt-3 text-ink-soft">
            Terima kasih! Pembayaran untuk pesanan #{order.id} telah diterima.
          </p>
          <div className="mt-6 rounded-2xl border border-ink/10 bg-cream p-5 text-left">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink-soft">Status</span>
              <StatusBadge status={order.status} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-ink-soft">Tanggal</span>
              <span className="text-sm font-medium text-ink">{formatDate(order.created_at)}</span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-ink-soft">Total</span>
              <span className="text-sm font-medium text-ink">{formatRupiah(order.total)}</span>
            </div>
          </div>
        </>
      )}
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        {orderId && (
          <Link
            to={`/orders/${orderId}`}
            className="rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark"
          >
            Lihat Pesanan
          </Link>
        )}
        {order && (
          <Button
            onClick={() => generateOrderPDF(order)}
            variant="secondary"
            className="rounded-lg px-6 py-2.5 text-sm font-semibold"
          >
            Download Invoice PDF
          </Button>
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
