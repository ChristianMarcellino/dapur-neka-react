import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Order } from "../types";
import { fetchMyOrders } from "../services/orders";
import { formatDate, formatRupiah } from "../utils/format";
import { EmptyState, ErrorState, Spinner, StatusBadge } from "../components/ui";

export function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchMyOrders();
      setOrders(data);
    } catch {
      setError("Gagal memuat pesanan Anda.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-8 font-display text-3xl font-bold text-ink">Pesanan Saya</h1>

      {isLoading && <Spinner />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!isLoading && !error && orders.length === 0 && (
        <EmptyState
          title="Belum ada pesanan"
          description="Pesanan Anda akan muncul di sini setelah checkout pertama."
          action={
            <Link
              to="/menu"
              className="inline-block rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark"
            >
              Mulai Pesan
            </Link>
          }
        />
      )}

      <ul className="space-y-4">
        {orders.map((order) => (
          <li key={order.id}>
            <Link
              to={`/orders/${order.id}`}
              className="block rounded-2xl border border-ink/10 bg-cream p-5 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold text-ink">Pesanan #{order.id}</p>
                  <p className="text-sm text-ink-soft">{formatDate(order.created_at)}</p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-3 text-sm">
                <span className="text-ink-soft">
                  {order.items.length} jenis menu
                  {order.status === "partially_paid" && parseFloat(order.remaining_amount) > 0 && (
                    <> · Sisa {formatRupiah(order.remaining_amount)}</>
                  )}
                </span>
                <span className="font-bold text-ink">{formatRupiah(order.total)}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
