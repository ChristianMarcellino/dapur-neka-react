import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Order, OrderStatus } from "../../types";
import { deleteOrder, fetchAdminOrder, updateOrderStatus } from "../../services/orders";
import { formatDate, formatRupiah, orderStatusLabel } from "../../utils/format";
import { generateOrderPDF } from "../../utils/pdf";
import { useToast } from "../../contexts/ToastContext";
import { Button, ConfirmDialog, ErrorState, Select, Spinner, StatusBadge } from "../../components/ui";

const STATUS_OPTIONS: OrderStatus[] = ["pending", "partially_paid", "paid", "cancelled", "failed"];

export function AdminOrderDetailPage() {
  const { showToast } = useToast();
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<OrderStatus>("pending");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(() => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    fetchAdminOrder(Number(id))
      .then((data) => {
        setOrder(data);
        setStatus(data.status);
      })
      .catch(() => setError("Pesanan tidak ditemukan."))
      .finally(() => setIsLoading(false));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleStatusSave() {
    if (!order) return;
    setIsSaving(true);
    setSaveMessage(null);

    try {
      const updated = await updateOrderStatus(order.id, status);
      setOrder(updated);
      showToast("success", "Status pesanan berhasil diperbarui");
      setSaveMessage("Status berhasil diperbarui.");
    } catch {
      setSaveMessage("Gagal memperbarui status.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!order) return;
    setIsDeleting(true);

    try {
      await deleteOrder(order.id);
      showToast("success", "Pesanan berhasil dihapus");
      window.location.href = "/admin/orders";
    } catch {
      setSaveMessage("Gagal menghapus pesanan.");
      setDeleteConfirm(false);
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) return <Spinner />;
  if (error || !order) return <ErrorState message={error ?? "Pesanan tidak ditemukan."} onRetry={load} />;

  const remaining = parseFloat(order.remaining_amount);

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/orders" className="text-sm font-medium text-ink-soft hover:text-brand">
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
          <Button variant="danger" onClick={() => setDeleteConfirm(true)}>
            Hapus Pesanan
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
              <span className="text-ink-soft">Sisa</span>
              <span className="font-bold text-brand">{formatRupiah(order.remaining_amount)}</span>
            </div>
          )}
          {order.due_date && (
            <div className="flex justify-between">
              <span className="text-ink-soft">Jatuh Tempo</span>
              <span className="font-medium text-ink">{formatDate(order.due_date)}</span>
            </div>
          )}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-ink/10 bg-cream p-5 text-sm">
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">Kontak Pelanggan</h2>
        <p className="text-ink">{order.customer_name}</p>
        <p className="text-ink-soft">{order.customer_email}</p>
        <p className="text-ink-soft">{order.customer_phone}</p>
      </section>

      {order.payments && order.payments.length > 0 && (
        <section className="mt-4 rounded-2xl border border-ink/10 bg-cream p-5">
          <h2 className="mb-3 font-display text-lg font-semibold text-ink">Riwayat Pembayaran</h2>
          <ul className="divide-y divide-ink/10 text-sm">
            {order.payments.map((payment) => (
              <li key={payment.id} className="flex items-center justify-between gap-3 py-2.5">
                <span>
                  <span className="block font-medium text-ink">{payment.transaction_id}</span>
                  {payment.paid_at && (
                    <span className="block text-xs text-ink-soft">{formatDate(payment.paid_at)}</span>
                  )}
                </span>
                <span className="flex items-center gap-3">
                  <span className="font-medium text-ink">{formatRupiah(payment.amount)}</span>
                  <StatusBadge status={payment.status} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-4 rounded-2xl border border-ink/10 bg-cream p-5">
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">Ubah Status</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Select label="Status pesanan" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {orderStatusLabel(option)}
                </option>
              ))}
            </Select>
          </div>
          <Button onClick={handleStatusSave} disabled={isSaving || status === order.status}>
            {isSaving ? "Menyimpan..." : "Simpan Status"}
          </Button>
        </div>
        {saveMessage && <p className="mt-3 text-sm text-ink-soft">{saveMessage}</p>}
      </section>

      {deleteConfirm && (
        <ConfirmDialog
          title="Hapus Pesanan"
          message={`Apakah Anda yakin ingin menghapus pesanan #${order?.id}? Tindakan ini tidak dapat dibatalkan.`}
          confirmText="Hapus"
          cancelText="Batal"
          onConfirm={handleDelete}
          onCancel={() => setDeleteConfirm(false)}
          isConfirming={isDeleting}
        />
      )}
    </div>
  );
}
