import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useToast } from "../contexts/ToastContext";
import { createOrder } from "../services/orders";
import { formatRupiah } from "../utils/format";
import { Button, Input } from "../components/ui";

function minDueDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function CheckoutPage() {
  const { showToast } = useToast();
  const { user } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [paymentType, setPaymentType] = useState<"full" | "partial">("full");
  const [paymentMethod, setPaymentMethod] = useState<"online" | "whatsapp">("online");
  const [dueDate, setDueDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if cart contains Bakery or Catering items for DP eligibility
  const hasDpEligibleItems = items.some(item => item.product.category === "bakery" || item.product.category === "catering");

  // DP is 20% only for Bakery/Catering, otherwise it's regular full payment
  const dpPercentage = hasDpEligibleItems ? 0.2 : 0;
  const payNow = paymentType === "partial" ? totalPrice * dpPercentage : totalPrice;
  const remaining = paymentType === "partial" ? totalPrice - payNow : 0;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Keranjang kosong</h1>
        <p className="mt-2 text-sm text-ink-soft">Tambahkan menu terlebih dahulu sebelum checkout.</p>
        <Link to="/menu" className="mt-6 inline-block rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark">
          Lihat Menu
        </Link>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const outOfStockItems = items.filter((item) => item.quantity > item.product.stock);
    if (outOfStockItems.length > 0) {
      const names = outOfStockItems.map((item) => item.product.name).join(", ");
      setError(`Stok tidak cukup untuk: ${names}. Silakan perbarui keranjang Anda.`);
      setIsSubmitting(false);
      return;
    }
    
    try {
      const response = await createOrder({
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        payment_type: paymentType,
        payment_method: paymentMethod,
        due_date: paymentType === "partial" ? dueDate : undefined,
        items: items.map((item) => ({ product_id: item.product.id, quantity: item.quantity })),
      });

      const orderId = response.data.id;
      clearCart();
      showToast("success", "Pesanan berhasil dibuat");
      
      if (paymentMethod === "online" && response.invoice_url) {
        window.open(response.invoice_url, '_blank');
      } else if (paymentMethod === "whatsapp") {
        const orderNumber = String(orderId).padStart(6, '0');
        const itemsList = items.map(item => 
          `${item.product.name} x${item.quantity} - ${formatRupiah(parseFloat(item.product.price) * item.quantity)}`
        ).join('\n');
        
        const message = `Halo Dapur Neka! 🍽️

Saya ingin memesan:
No. Pesanan: ${orderNumber}
Nama: ${name}
Email: ${email}
No. HP: ${phone}

Items:
${itemsList}

Total: ${formatRupiah(totalPrice)}
Metode Pembayaran: ${paymentType === 'partial' ? 'DP 20%' : 'Lunas'}
${paymentType === 'partial' ? `Bayar Sekarang: ${formatRupiah(payNow)}\nSisa: ${formatRupiah(remaining)}` : ''}

Mohon diproses ya! Terima kasih. 🙏`;
        
        const whatsappUrl = `https://wa.me/6282185064287?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
      }
      
      navigate(`/orders/${orderId}`);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        const data = err.response.data as { message?: string };
        setError(data.message ?? "Gagal membuat pesanan. Silakan coba lagi.");
      } else {
        setError("Gagal membuat pesanan. Periksa koneksi Anda.");
        console.log(err)
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-8 font-display text-3xl font-bold text-ink">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid gap-8 md:grid-cols-5">
        <div className="space-y-6 md:col-span-3">
          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Data Pemesan</h2>
            <div className="space-y-4">
              <Input label="Nama" value={name} onChange={(e) => setName(e.target.value)} required />
              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <Input
                label="No. Telepon"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xxxxxxxxxx"
                required
              />
            </div>
          </section>

          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Metode Pembayaran</h2>
            <div className="space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  paymentMethod === "online" ? "border-brand bg-brand-light/50" : "border-ink/15"
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  checked={paymentMethod === "online"}
                  onChange={() => setPaymentMethod("online")}
                  className="mt-1 accent-brand"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">Pembayaran Online</span>
                  <span className="block text-sm text-ink-soft">
                    Bayar melalui gateway pembayaran Xendit
                  </span>
                </span>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  paymentMethod === "whatsapp" ? "border-brand bg-brand-light/50" : "border-ink/15"
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  checked={paymentMethod === "whatsapp"}
                  onChange={() => setPaymentMethod("whatsapp")}
                  className="mt-1 accent-brand"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">WhatsApp</span>
                  <span className="block text-sm text-ink-soft">
                    Kirim pesanan via WhatsApp ke admin
                  </span>
                </span>
              </label>

              {paymentMethod === "online" && (
                <>
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                      paymentType === "full" ? "border-brand bg-brand-light/50" : "border-ink/15"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_type"
                      checked={paymentType === "full"}
                      onChange={() => setPaymentType("full")}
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
                        paymentType === "partial" ? "border-brand bg-brand-light/50" : "border-ink/15"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_type"
                        checked={paymentType === "partial"}
                        onChange={() => setPaymentType("partial")}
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

                  {paymentType === "partial" && (
                    <Input
                      label="Tanggal Jatuh Tempo Pelunasan"
                      type="date"
                      value={dueDate}
                      min={minDueDate()}
                      onChange={(e) => setDueDate(e.target.value)}
                      required
                    />
                  )}
                </>
              )}

              {paymentMethod === "whatsapp" && (
                <div className="rounded-lg bg-brand-light/30 border border-brand/20 p-3 text-sm text-ink-soft">
                  <p>Pesanan Anda akan dikirim via WhatsApp dengan detail lengkap. Admin akan memproses pesanan setelah menerima pesanan Anda.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="md:col-span-2">
          <div className="sticky top-20 rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Ringkasan Pesanan</h2>
            <ul className="space-y-2 text-sm">
              {items.map((item) => (
                <li key={item.product.id} className="flex justify-between gap-2">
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
              {paymentMethod === "online" && (
                <>
                  <div className="flex justify-between">
                    <span className="text-ink-soft">Bayar Sekarang</span>
                    <span className="font-bold text-brand">{formatRupiah(payNow)}</span>
                  </div>
                  {remaining > 0 && (
                    <div className="flex justify-between">
                      <span className="text-ink-soft">Sisa Pembayaran</span>
                      <span className="font-medium text-ink">{formatRupiah(remaining)}</span>
                    </div>
                  )}
                </>
              )}
            </div>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>
            )}

            <Button type="submit" disabled={isSubmitting} className="mt-5 w-full">
              {isSubmitting ? "Memproses..." : paymentMethod === "whatsapp" ? "Kirim via WhatsApp" : `Bayar ${formatRupiah(payNow)}`}
            </Button>
            <p className="mt-3 text-center text-xs text-ink-soft">
              {paymentMethod === "online" ? "Stok baru dipotong setelah pembayaran berhasil diverifikasi." : "Admin akan memproses pesanan setelah menerima pesan WhatsApp Anda."}
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
