import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useToast } from "../contexts/ToastContext";
import { formatRupiah } from "../utils/format";
import { Button } from "../components/ui";
import { Spinner } from "../components/ui";
import { whatsappCheckoutsService, type WhatsappCheckoutDraft } from "../services/whatsappCheckouts";

export function WhatsappOrderReviewPage() {
  const { token } = useParams<{ token: string }>();
  const { showToast } = useToast();

  const [draft, setDraft] = useState<WhatsappCheckoutDraft | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  useEffect(() => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    async function loadDraft() {
      try {
        const data = await whatsappCheckoutsService.getDraft(token as string);
        setDraft(data);
      } catch (error) {
        showToast("error", "Gagal memuat pesanan");
      } finally {
        setIsLoading(false);
      }
    }

    loadDraft();
  }, [token, showToast]);

  async function handleAccept() {
    if (!token) return;

    setIsAccepting(true);
    try {
      const response = await whatsappCheckoutsService.acceptDraft(token as string);
      showToast("success", "Pesanan berhasil diterima");
      if (draft) {
        setDraft({ ...draft, status: "accepted", order_id: response.order_id });
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Gagal menerima pesanan";
      showToast("error", errorMessage);
    } finally {
      setIsAccepting(false);
    }
  }

  async function handleReject() {
    if (!token) return;

    if (!confirm("Apakah Anda yakin ingin menolak pesanan ini?")) {
      return;
    }

    setIsRejecting(true);
    try {
      await whatsappCheckoutsService.rejectDraft(token as string);
      showToast("success", "Pesanan berhasil ditolak");
      if (draft) {
        setDraft({ ...draft, status: "rejected" });
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Gagal menolak pesanan";
      showToast("error", errorMessage);
    } finally {
      setIsRejecting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <Spinner />
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Pesanan tidak ditemukan</h1>
        <p className="mt-2 text-sm text-ink-soft">Link pesanan tidak valid atau telah dihapus.</p>
        <Link to="/admin/orders" className="mt-6 inline-block rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark">
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Token tidak valid</h1>
        <p className="mt-2 text-sm text-ink-soft">Link pesanan tidak valid.</p>
        <Link to="/admin/orders" className="mt-6 inline-block rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark">
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  const canAccept = draft.status === "pending" && !draft.is_expired;
  const canReject = draft.status === "pending" && !draft.is_expired;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-ink">Review Pesanan WhatsApp</h1>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
            draft.status === "accepted" ? "bg-green-100 text-green-800" :
            draft.status === "rejected" ? "bg-red-100 text-red-800" :
            draft.is_expired ? "bg-gray-100 text-gray-800" :
            "bg-yellow-100 text-yellow-800"
          }`}>
            {draft.status === "accepted" ? "Diterima" :
             draft.status === "rejected" ? "Ditolak" :
             draft.is_expired ? "Kadaluarsa" :
             "Menunggu"}
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-6 md:col-span-2">
          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Data Pemesan</h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-ink-soft">Nama:</span>
                <span className="ml-2 font-medium text-ink">{draft.customer_name}</span>
              </div>
              <div>
                <span className="text-ink-soft">Email:</span>
                <span className="ml-2 font-medium text-ink">{draft.customer_email}</span>
              </div>
              <div>
                <span className="text-ink-soft">No. Telepon:</span>
                <span className="ml-2 font-medium text-ink">{draft.customer_phone}</span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Item Pesanan</h2>
            <ul className="space-y-3 text-sm">
              {draft.items.map((item) => (
                <li key={item.product_id} className="flex justify-between gap-2 border-b border-ink/10 pb-3 last:border-0 last:pb-0">
                  <div className="flex-1">
                    <p className="font-medium text-ink">{item.product_name}</p>
                    <p className="text-xs text-ink-soft">
                      {formatRupiah(item.unit_price)} × {item.quantity}
                    </p>
                    <p className="text-xs text-ink-soft">
                      Stok tersedia: {item.current_stock}
                    </p>
                  </div>
                  <span className="font-semibold text-ink">
                    {formatRupiah(item.subtotal)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Status & Informasi</h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-ink-soft">Status:</span>
                <span className="ml-2 font-medium text-ink capitalize">{draft.status}</span>
              </div>
              <div>
                <span className="text-ink-soft">ID Pesanan:</span>
                <span className="ml-2 font-mono text-xs text-ink">{draft.token}</span>
              </div>
              <div>
                <span className="text-ink-soft">Dibuat:</span>
                <span className="ml-2 font-medium text-ink">
                  {new Date(draft.created_at).toLocaleString("id-ID")}
                </span>
              </div>
              <div>
                <span className="text-ink-soft">Kadaluarsa:</span>
                <span className="ml-2 font-medium text-ink">
                  {new Date(draft.expires_at).toLocaleString("id-ID")}
                </span>
              </div>
              {draft.order_id && (
                <div>
                  <span className="text-ink-soft">Order ID:</span>
                  <Link to={`/admin/orders/${draft.order_id}`} className="ml-2 font-medium text-brand hover:underline">
                    #{draft.order_id}
                  </Link>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="md:col-span-1">
          <div className="sticky top-20 rounded-2xl border border-ink/10 bg-cream p-5">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">Ringkasan</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Total Item</span>
                <span className="font-medium text-ink">{draft.items.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Total Harga</span>
                <span className="font-semibold text-ink">{formatRupiah(draft.total)}</span>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {canAccept && (
                <Button
                  onClick={handleAccept}
                  disabled={isAccepting}
                  className="w-full"
                >
                  {isAccepting ? "Memproses..." : "Terima Pesanan"}
                </Button>
              )}
              {canReject && (
                <button
                  onClick={handleReject}
                  disabled={isRejecting}
                  className="w-full rounded-lg border border-brand px-4 py-2.5 text-sm font-semibold text-brand hover:bg-brand-light disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isRejecting ? "Memproses..." : "Tolak Pesanan"}
                </button>
              )}
              {!canAccept && !canReject && (
                <div className="rounded-lg bg-ink/5 p-3 text-center text-sm text-ink-soft">
                  {draft.status === "accepted" && "Pesanan telah diterima"}
                  {draft.status === "rejected" && "Pesanan telah ditolak"}
                  {draft.is_expired && "Pesanan telah kadaluarsa"}
                </div>
              )}
            </div>

            {draft.order_id && (
              <Link
                to={`/admin/orders/${draft.order_id}`}
                className="mt-4 block text-center text-sm text-brand hover:underline"
              >
                Lihat Order
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
