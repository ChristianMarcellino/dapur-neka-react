import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { FormEvent } from "react";
import type { Product } from "../../types";
import { fetchProducts } from "../../services/products";
import { adminCreateOrder } from "../../services/orders";
import { formatRupiah } from "../../utils/format";
import { useToast } from "../../contexts/ToastContext";
import { Button, ErrorState, Input, Modal, Spinner } from "../../components/ui";

interface OrderItem {
  product_id: number;
  quantity: number;
  product: Product;
}

interface FormData {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  order_method: "whatsapp" | "offline";
  payment_type: "full" | "partial";
  pickup_datetime: string;
  due_date: string;
  paid_amount: string;
}

export function AdminCreateOrderPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"all" | "bakery" | "sarapan" | "frozen_food" | "catering">("all");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    order_method: "offline",
    payment_type: "full",
    pickup_datetime: "",
    due_date: "",
    paid_amount: "0",
  });

  const load = useCallback(() => {
    setIsLoading(true);
    setError(null);
    fetchProducts()
      .then(setProducts)
      .catch(() => setError("Gagal memuat produk."))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalPrice = orderItems.reduce(
    (sum, item) => sum + parseFloat(item.product.price) * item.quantity,
    0,
  );

  // Check if order has bakery or catering items for DP eligibility
  const hasDpEligibleItems = orderItems.some(
    (item) => item.product.category === "bakery" || item.product.category === "catering"
  );

  function addItem(product: Product) {
    const existing = orderItems.find((item) => item.product_id === product.id);
    if (existing) {
      setOrderItems(
        orderItems.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
    } else {
      setOrderItems([...orderItems, { product_id: product.id, quantity: 1, product }]);
    }
  }

  function removeItem(productId: number) {
    setOrderItems(orderItems.filter((item) => item.product_id !== productId));
  }

  function updateQuantity(productId: number, quantity: number) {
    if (quantity <= 0) {
      removeItem(productId);
    } else {
      setOrderItems(
        orderItems.map((item) =>
          item.product_id === productId ? { ...item, quantity } : item,
        ),
      );
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaveError(null);
    setIsSubmitting(true);

    if (orderItems.length === 0) {
      setSaveError("Tambahkan minimal satu produk ke pesanan.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await adminCreateOrder({
        customer_name: formData.customer_name,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        order_method: formData.order_method,
        payment_type: formData.payment_type,
        pickup_datetime: formData.pickup_datetime,
        due_date: formData.payment_type === "partial" ? formData.due_date : undefined,
        paid_amount: formData.paid_amount ? parseFloat(formData.paid_amount) : undefined,
        items: orderItems.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
        })),
      });

      showToast("success", "Pesanan berhasil dibuat");
      navigate(`/admin/orders/${response.data.id}`);
    } catch (err: any) {
      setSaveError(err.response?.data?.message || "Gagal membuat pesanan.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-ink">Buat Pesanan Manual</h1>
        <p className="mt-1 text-sm text-ink-soft">Buat pesanan baru untuk pelanggan secara manual.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-8 md:grid-cols-5">
        <div className="space-y-6 md:col-span-3">
          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Data Pelanggan</h2>
            <div className="space-y-4">
              <Input
                label="Nama"
                value={formData.customer_name}
                onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                required
              />
              <Input
                label="Email"
                type="email"
                value={formData.customer_email}
                onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                required
              />
              <Input
                label="No. Telepon"
                type="tel"
                value={formData.customer_phone}
                onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                placeholder="08xxxxxxxxxx"
                required
              />
            </div>
          </section>

          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <div className="mb-4 flex items-center justify-between flex-wrap gap-4">
              <h2 className="font-display text-lg font-semibold text-ink">Item Pesanan</h2>
              <div className="flex items-center gap-3">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value as any)}
                  className="rounded-lg border border-ink/15 bg-cream px-3 py-2 text-sm focus:border-brand focus:outline-none"
                >
                  <option value="all">Semua Kategori</option>
                  <option value="bakery">Bakery</option>
                  <option value="sarapan">Sarapan</option>
                  <option value="frozen_food">Frozen Food</option>
                  <option value="catering">Catering</option>
                </select>
                <Button type="button" variant="secondary" onClick={() => setModalOpen(true)}>
                  + Tambah Produk
                </Button>
              </div>
            </div>

            {orderItems.length === 0 ? (
              <p className="text-sm text-ink-soft">Belum ada item ditambahkan.</p>
            ) : (
              <ul className="divide-y divide-ink/10">
                {orderItems.map((item) => (
                  <li key={item.product_id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex-1">
                      <p className="font-medium text-ink">{item.product.name}</p>
                      <p className="text-sm text-ink-soft">{formatRupiah(item.product.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product_id, item.quantity - 1)}
                        className="rounded-lg bg-ink/10 px-2 py-1 text-ink hover:bg-ink/20"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-sm font-medium text-ink">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                        className="rounded-lg bg-ink/10 px-2 py-1 text-ink hover:bg-ink/20"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.product_id)}
                        className="ml-2 text-red-700 hover:text-red-800"
                      >
                        Hapus
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Metode Pemesanan</h2>
            <div className="space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  formData.order_method === "whatsapp" ? "border-brand bg-brand-light/50" : "border-ink/15"
                }`}
              >
                <input
                  type="radio"
                  name="order_method"
                  checked={formData.order_method === "whatsapp"}
                  onChange={() => setFormData({ ...formData, order_method: "whatsapp" })}
                  className="mt-1 accent-brand"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">WhatsApp</span>
                  <span className="block text-sm text-ink-soft">
                    Pesanan via WhatsApp ke pelanggan
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  formData.order_method === "offline" ? "border-brand bg-brand-light/50" : "border-ink/15"
                }`}
              >
                <input
                  type="radio"
                  name="order_method"
                  checked={formData.order_method === "offline"}
                  onChange={() => setFormData({ ...formData, order_method: "offline" })}
                  className="mt-1 accent-brand"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">Offline</span>
                  <span className="block text-sm text-ink-soft">
                    Pesanan langsung (walk-in)
                  </span>
                </span>
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Waktu Pengambilan</h2>
            <Input
              label="Pilih Tanggal & Waktu"
              type="datetime-local"
              value={formData.pickup_datetime}
              onChange={(e) => setFormData({ ...formData, pickup_datetime: e.target.value })}
              required
            />
          </section>

          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Metode Pembayaran</h2>
            <div className="space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  formData.payment_type === "full" ? "border-brand bg-brand-light/50" : "border-ink/15"
                }`}
              >
                <input
                  type="radio"
                  name="payment_type"
                  checked={formData.payment_type === "full"}
                  onChange={() => setFormData({ ...formData, payment_type: "full" })}
                  className="mt-1 accent-brand"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">Bayar Penuh</span>
                  <span className="block text-sm text-ink-soft">
                    Bayar {formatRupiah(totalPrice)} sekarang, selesai.
                  </span>
                </span>
              </label>

              {hasDpEligibleItems && (
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    formData.payment_type === "partial" ? "border-brand bg-brand-light/50" : "border-ink/15"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_type"
                    checked={formData.payment_type === "partial"}
                    onChange={() => setFormData({ ...formData, payment_type: "partial" })}
                    className="mt-1 accent-brand"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-ink">Bayar DP 20%</span>
                    <span className="block text-sm text-ink-soft">
                      Bayar {formatRupiah(totalPrice * 0.2)} sekarang, sisanya sebelum jatuh tempo.
                    </span>
                  </span>
                </label>
              )}

              {formData.payment_type === "partial" && (
                <Input
                  label="Tanggal Jatuh Tempo Pelunasan"
                  type="date"
                  value={formData.due_date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                  required
                />
              )}

              {formData.order_method === "offline" && (
                <Input
                  label="Jumlah yang Sudah Dibayar"
                  type="number"
                  value={formData.paid_amount}
                  onChange={(e) => setFormData({ ...formData, paid_amount: e.target.value })}
                  min="0"
                  step="0.01"
                />
              )}
            </div>
          </section>
        </div>

        <aside className="md:col-span-2">
          <div className="sticky top-20 rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Ringkasan Pesanan</h2>
            <ul className="space-y-2 text-sm">
              {orderItems.map((item) => (
                <li key={item.product_id} className="flex justify-between gap-2">
                  <span className="text-ink-soft">
                    {item.product.name} × {item.quantity}
                  </span>
                  <span className="font-medium text-ink">
                    {formatRupiah(parseFloat(item.product.price) * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-1.5 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Total Pesanan</span>
                <span className="font-semibold text-ink">{formatRupiah(totalPrice)}</span>
              </div>
              {formData.payment_type === "partial" && hasDpEligibleItems && (
                <>
                  <div className="flex justify-between">
                    <span className="text-ink-soft">DP 20%</span>
                    <span className="font-bold text-brand">{formatRupiah(totalPrice * 0.2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-soft">Sisa Pembayaran</span>
                    <span className="font-medium text-ink">{formatRupiah(totalPrice * 0.8)}</span>
                  </div>
                </>
              )}
              {formData.order_method === "offline" && formData.paid_amount && (
                <div className="flex justify-between">
                  <span className="text-ink-soft">Sudah Dibayar</span>
                  <span className="font-medium text-emerald-700">{formatRupiah(parseFloat(formData.paid_amount))}</span>
                </div>
              )}
            </div>

            {saveError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{saveError}</p>
            )}

            <Button type="submit" disabled={isSubmitting} className="mt-5 w-full">
              {isSubmitting ? "Memproses..." : "Buat Pesanan"}
            </Button>
          </div>
        </aside>
      </form>

      {modalOpen && (
        <Modal title="Tambah Produk" onClose={() => setModalOpen(false)}>
          <div className="space-y-4">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk..."
              className="w-full rounded-lg border border-ink/15 bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-brand"
              autoFocus
            />
            <div className="max-h-96 overflow-y-auto space-y-2">
              {filtered.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    addItem(product);
                    setModalOpen(false);
                  }}
                  className="w-full rounded-lg border border-ink/10 bg-cream p-3 text-left hover:border-brand transition-colors"
                  disabled={product.stock <= 0}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-ink">{product.name}</p>
                      <p className="text-sm text-ink-soft">{formatRupiah(product.price)}</p>
                    </div>
                    <span className={`text-xs font-medium ${
                      product.stock <= 0 ? "text-red-700" : "text-ink-soft"
                    }`}>
                      Stok: {product.stock}
                    </span>
                  </div>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="text-center text-sm text-ink-soft">Produk tidak ditemukan.</p>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}