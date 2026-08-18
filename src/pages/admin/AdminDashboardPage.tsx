import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Order, Product } from "../../types";
import { fetchAdminOrders } from "../../services/orders";
import { fetchProducts } from "../../services/products";
import { formatRupiah, formatDate } from "../../utils/format";
import { ErrorState, Spinner, StatusBadge } from "../../components/ui";

export function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchAdminOrders(), fetchProducts()])
      .then(([orderData, productData]) => {
        setOrders(orderData);
        setProducts(productData);
      })
      .catch(() => setError("Gagal memuat data dashboard."))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Spinner />;
  if (error) return <ErrorState message={error} />;

  const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.paid_amount), 0);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const partialOrders = orders.filter((o) => o.status === "partially_paid").length;
  const lowStock = products.filter((p) => p.stock <= 5);

  const stats = [
    { label: "Total Pesanan", value: String(orders.length) },
    { label: "Pendapatan Diterima", value: formatRupiah(totalRevenue) },
    { label: "Menunggu Pembayaran", value: String(pendingOrders) },
    { label: "Dibayar Sebagian", value: String(partialOrders) },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-ink">Dashboard</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-ink/10 bg-cream p-5">
            <p className="text-sm text-ink-soft">{stat.label}</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-ink/10 bg-cream p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">Pesanan Terbaru</h2>
            <Link to="/admin/orders" className="text-sm font-semibold text-brand hover:underline">
              Semua →
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="text-sm text-ink-soft">Belum ada pesanan.</p>
          ) : (
            <ul className="divide-y divide-ink/10">
              {orders.slice(0, 6).map((order) => (
                <li key={order.id} className="py-2.5">
                  <Link to={`/admin/orders/${order.id}`} className="flex items-center justify-between gap-3 text-sm">
                    <span>
                      <span className="font-semibold text-ink">#{order.id}</span>{" "}
                      <span className="text-ink-soft">{order.customer_name}</span>
                      <span className="block text-xs text-ink-soft">{formatDate(order.created_at)}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="font-medium text-ink">{formatRupiah(order.total)}</span>
                      <StatusBadge status={order.status} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-ink/10 bg-cream p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">Stok Menipis (≤ 5)</h2>
            <Link to="/admin/products" className="text-sm font-semibold text-brand hover:underline">
              Kelola →
            </Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-ink-soft">Semua stok aman.</p>
          ) : (
            <ul className="divide-y divide-ink/10">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="text-ink">{product.name}</span>
                  <span className={`font-bold ${product.stock === 0 ? "text-red-700" : "text-amber-700"}`}>
                    {product.stock} tersisa
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
