import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Order, OrderStatus } from "../../types";
import { fetchAdminOrders } from "../../services/orders";
import { formatDate, formatRupiah } from "../../utils/format";
import { Button, EmptyState, ErrorState, Select, Spinner, StatusBadge } from "../../components/ui";

const STATUS_FILTERS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "Semua Status" },
  { value: "pending", label: "Menunggu Pembayaran" },
  { value: "partially_paid", label: "Dibayar Sebagian" },
  { value: "paid", label: "Lunas" },
  { value: "cancelled", label: "Dibatalkan" },
  { value: "failed", label: "Gagal" },
];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");

  const load = useCallback(() => {
    setIsLoading(true);
    setError(null);
    fetchAdminOrders()
      .then(setOrders)
      .catch(() => setError("Gagal memuat pesanan."))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (isLoading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const filtered = statusFilter === "all" ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl font-bold text-ink">Pesanan</h1>
        <div className="flex items-center gap-3">
          <div className="w-full sm:w-56">
            <Select
              label="Filter status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as OrderStatus | "all")}
            >
              {STATUS_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </div>
          <Button className="mt-4.5" onClick={() => window.location.href = "/admin/orders/create"}>
            + Buat Pesanan
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="Tidak ada pesanan" description="Belum ada pesanan dengan status ini." />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/10 bg-cream">
          <table className="w-full min-w-160 text-left text-sm">
            <thead className="border-b border-ink/10 text-xs text-ink-soft uppercase">
              <tr>
                <th className="px-4 py-3">Pesanan</th>
                <th className="px-4 py-3">Pelanggan</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Sisa</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {filtered.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">#{order.order_id}</p>
                    <p className="text-xs text-ink-soft">{formatDate(order.created_at)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-ink">{order.customer_name}</p>
                    <p className="text-xs text-ink-soft">{order.customer_email}</p>
                  </td>
                  <td className="px-4 py-3 font-medium text-ink">{formatRupiah(order.total)}</td>
                  <td className="px-4 py-3 text-ink-soft">
                    {parseFloat(order.remaining_amount) > 0 ? formatRupiah(order.remaining_amount) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/admin/orders/${order.id}`}
                      className="text-sm font-semibold text-brand hover:underline"
                    >
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
