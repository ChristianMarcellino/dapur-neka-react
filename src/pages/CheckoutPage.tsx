import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useToast } from "../contexts/ToastContext";
import { formatRupiah } from "../utils/format";
import { Button, Input } from "../components/ui";
import { clearProductsCache } from "./MenuPage";
import { whatsappCheckoutsService } from "../services/whatsappCheckouts";

export function CheckoutPage() {
  const { showToast } = useToast();
  const { user } = useAuth();
  const { items, totalPrice, clearCart } = useCart();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    setIsSubmitting(true);

    try {
      const itemsList = items.map(item => 
        `${item.product.name} x${item.quantity} - ${formatRupiah(parseFloat(item.product.price) * item.quantity)}`
      ).join('\n');

      const draftRequest = {
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        items: items.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      };

      const draftResponse = await whatsappCheckoutsService.createDraft(draftRequest);

      const message = `Halo Dapur Neka! 🍽️

Saya ingin memesan:
Nama: ${name}
Email: ${email}
No. HP: ${phone}

Items:
${itemsList}

Total: ${formatRupiah(totalPrice)}

ID Pesanan: ${draftResponse.token}
Review pesanan: ${draftResponse.review_url}

Mohon diproses ya! Terima kasih. 🙏`;

      const whatsappUrl = `https://wa.me/6282185064287?text=${encodeURIComponent(message)}`;

      clearCart();
      clearProductsCache();
      showToast("success", "Pesanan dikirim via WhatsApp");

      setIsSubmitting(false);
      window.location.href = whatsappUrl;
    } catch (error) {
      setIsSubmitting(false);
      showToast("error", "Gagal membuat pesanan. Silakan coba lagi.");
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
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Metode Pemesanan</h2>
            <div className="rounded-lg bg-brand-light/30 border border-brand/20 p-4 text-sm text-ink-soft">
              <p className="mb-2">Pesanan Anda akan dikirim via WhatsApp ke admin dengan link review untuk admin menyetujui pesanan.</p>
              <p className="font-medium text-ink">Admin akan memproses pesanan setelah menyetujui melalui link review.</p>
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
            </div>

            <Button type="submit" disabled={isSubmitting} className="mt-5 w-full">
              {isSubmitting ? "Memproses..." : "Lanjut ke WhatsApp"}
            </Button>
            <p className="mt-3 text-center text-xs text-ink-soft">
              Admin akan meninjau dan menyetujui pesanan Anda melalui link review.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}
