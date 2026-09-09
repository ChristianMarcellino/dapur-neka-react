import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Order } from "../types";
import { fetchOrder, payRemaining } from "../services/orders";
import { formatDate, formatRupiah } from "../utils/format";
import { generateOrderPDF } from "../utils/pdf";
import { useToast } from "../contexts/ToastContext";
import { Button, ErrorState, Spinner, StatusBadge } from "../components/ui";

export function OrderDetailPage() {
  const { showToast } = useToast();
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchOrder(Number(id));
      setOrder(data);
    } catch {
      setError("Gagal memuat pesanan.");
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!order) return;
    const needsRefresh = order.status === "pending" || order.status === "partially_paid";
    if (!needsRefresh) return;

    const interval = setInterval(async () => {
      try {
        const data = await fetchOrder(Number(id));
        setOrder(data);
      } catch {
        // Silent fail on refresh
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [order, id]);

  async function handlePayRemaining() {
    if (!order) return;
    setIsPaying(true);
    const newWindow = window.open('about:blank', '_blank');
    try {
      const response = await payRemaining(order.id);
      showToast("success", "Pembayaran sedang diproses");
      
      if (newWindow && response.invoice_url) {
        newWindow.location.href = response.invoice_url;
      }
      load();
    } catch (e: any) {
      console.log(e.message)
      setError("Gagal memulai pembayaran. Silakan coba lagi.");
    } finally {
      setIsPaying(false);
    }
  }

  if (isLoading) return <Spinner />;
  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <ErrorState message={error ?? "Pesanan tidak ditemukan."} onRetry={load} />
      </div>
    );
  }

  const remaining = parseFloat(order.remaining_amount);
  const canPayRemaining =
    remaining > 0 && (order.status === "partially_paid" || order.status === "pending");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/orders" className="text-sm font-medium text-ink-soft hover:text-brand">
        ← Semua pesanan
      </Link>

      <div className="mt-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">Pesanan #{order.id}</h1>
          <p className="mt-1 text-sm text-ink-soft">{formatDate(order.created_at)}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          <Button
            onClick={() => generateOrderPDF(order)}
            variant="secondary"
            className="!px-3 !py-1.5 text-xs"
          >
            Download PDF
          </Button>
        </div>
      </div>

      <section className="mt-6 rounded-2xl border border-ink/10 bg-cream p-5">
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">Item Pesanan</h2>
        <ul className="divide-y divide-ink/10">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-2.5 text-sm">
              <span className="text-ink">
                {item.item_name ?? `Produk #${item.product_id}`}{" "}
                <span className="text-ink-soft">× {item.quantity}</span>
              </span>
              <span className="font-medium text-ink">{formatRupiah(item.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1.5 border-t border-ink/10 pt-3 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-soft">Total</span>
            <span className="font-bold text-ink">{formatRupiah(order.total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-soft">Sudah Dibayar</span>
            <span className="font-medium text-emerald-800">{formatRupiah(order.paid_amount)}</span>
          </div>
          {remaining > 0 && (
            <div className="flex justify-between">
              <span className="text-ink-soft">Sisa Pembayaran</span>
              <span className="font-bold text-brand">{formatRupiah(order.remaining_amount)}</span>
            </div>
          )}
          {order.due_date && remaining > 0 && (
            <div className="flex justify-between">
              <span className="text-ink-soft">Jatuh Tempo</span>
              <span className="font-medium text-ink">{formatDate(order.due_date)}</span>
            </div>
          )}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-ink/10 bg-cream p-5 text-sm">
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">Kontak Pemesan</h2>
        <p className="text-ink">{order.customer_name}</p>
        <p className="text-ink-soft">{order.customer_email}</p>
        <p className="text-ink-soft">{order.customer_phone}</p>
      </section>

      {canPayRemaining && (
        <div className="mt-6 rounded-2xl border border-brand/30 bg-brand-light/50 p-5">
          <p className="text-sm text-ink">
            Sisa pembayaran <strong>{formatRupiah(order.remaining_amount)}</strong>
            {order.due_date && <> harus dilunasi sebelum {formatDate(order.due_date)}</>}.
          </p>
          <Button onClick={handlePayRemaining} disabled={isPaying} className="mt-4">
            {isPaying ? "Memproses..." : "Bayar Sisa Sekarang"}
          </Button>
        </div>
      )}
    </div>
  );
}
