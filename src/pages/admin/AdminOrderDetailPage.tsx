import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { Order, OrderStatus } from "../../types";
import { deleteOrder, fetchAdminOrder, updateOrder, updateOrderStatus } from "../../services/orders";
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
  const [editMode, setEditMode] = useState(false);
  const [editedData, setEditedData] = useState({
    order_method: order?.order_method || "whatsapp",
    payment_type: order?.payment_type || "full",
    paid_amount: order?.paid_amount || "0",
    due_date: order?.due_date ? String(order.due_date).split('T')[0] : "",
    pickup_datetime: order?.pickup_datetime ? String(order.pickup_datetime).slice(0, 16) : "",
  });

  const load = useCallback(() => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    fetchAdminOrder(Number(id))
      .then((data) => {
        setOrder(data);
        setStatus(data.status);
        setEditedData({
          order_method: data.order_method || "whatsapp",
          payment_type: data.payment_type || "full",
          paid_amount: data.paid_amount || "0",
          due_date: data.due_date ? String(data.due_date).split('T')[0] : "",
          pickup_datetime: data.pickup_datetime ? String(data.pickup_datetime).slice(0, 16) : "",
        });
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

  async function handleSaveEdit() {
    if (!order) return;
    setIsSaving(true);
    setSaveMessage(null);

    try {
      const updated = await updateOrder(order.id, {
        order_method: editedData.order_method as "whatsapp" | "offline",
        payment_type: editedData.payment_type as "full" | "partial",
        paid_amount: String(Number(editedData.paid_amount)),
        due_date: editedData.due_date || undefined,
        pickup_datetime: editedData.pickup_datetime || undefined,
      });
      setOrder(updated);
      setEditMode(false);
      showToast("success", "Pesanan berhasil diperbarui");
      setSaveMessage("Pesanan berhasil diperbarui.");
    } catch {
      setSaveMessage("Gagal memperbarui pesanan.");
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <Spinner />;
  if (error || !order) return <ErrorState message={error ?? "Pesanan tidak ditemukan."} onRetry={load} />;

  const remaining = parseFloat(order.remaining_amount);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/admin/orders" className="text-sm font-medium text-ink-soft hover:text-brand">
        ← Semua pesanan
      </Link>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Pesanan #{order.order_id}</h1>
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

      <section className="mt-6 rounded-2xl border border-ink/10 bg-cream p-4 sm:p-5">
        <h2 className="mb-3 font-display text-base sm:text-lg font-semibold text-ink">Item Pesanan</h2>
        <ul className="divide-y divide-ink/10">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-2.5 text-xs sm:text-sm">
              <span className="text-ink">
                {item.item_name ?? `Produk #${item.product_id}`}{" "}
                <span className="text-ink-soft">× {item.quantity}</span>
              </span>
              <span className="font-medium text-ink">{formatRupiah(item.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1.5 border-t border-ink/10 pt-3 text-xs sm:text-sm">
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

      <section className="mt-4 rounded-2xl border border-ink/10 bg-cream p-4 sm:p-5 text-xs sm:text-sm">
        <h2 className="mb-3 font-display text-base sm:text-lg font-semibold text-ink">Informasi Pesanan</h2>
        <div className="space-y-2">
          <div>
            <span className="text-ink-soft">Metode:</span>
            <span className="ml-2 font-medium text-ink capitalize">{order.order_method}</span>
          </div>
          <div>
            <span className="text-ink-soft">Tipe Pembayaran:</span>
            <span className="ml-2 font-medium text-ink capitalize">{order.payment_type}</span>
          </div>
          {order.pickup_datetime && (
            <div>
              <span className="text-ink-soft">Waktu Pengambilan:</span>
              <span className="ml-2 font-medium text-ink">{formatDate(order.pickup_datetime)}</span>
            </div>
          )}
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-ink/10 bg-cream p-4 sm:p-5 text-xs sm:text-sm">
        <h2 className="mb-3 font-display text-base sm:text-lg font-semibold text-ink">Kontak Pelanggan</h2>
        <p className="text-ink">{order.customer_name}</p>
        <p className="text-ink-soft">{order.customer_email}</p>
        <p className="text-ink-soft">{order.customer_phone}</p>
      </section>

      <section className="mt-4 rounded-2xl border border-ink/10 bg-cream p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-base sm:text-lg font-semibold text-ink">Ubah Status</h2>
          <Button variant="secondary" onClick={() => setEditMode(!editMode)} className="!px-3 !py-1.5 text-xs">
            {editMode ? "Batal Edit" : "Edit Detail"}
          </Button>
        </div>
        
        {!editMode && (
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
        )}

        {editMode && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-ink mb-1">Metode Pemesanan</label>
                <select
                  value={editedData.order_method}
                  onChange={(e) => setEditedData({ ...editedData, order_method: e.target.value as "whatsapp" | "offline" })}
                  className="w-full rounded-lg border border-ink/15 bg-cream px-3 py-2 text-xs sm:text-sm focus:border-brand focus:outline-none"
                >
                  <option value="whatsapp">WhatsApp</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-ink mb-1">Tipe Pembayaran</label>
                <select
                  value={editedData.payment_type}
                  onChange={(e) => setEditedData({ ...editedData, payment_type: e.target.value as "full" | "partial" })}
                  className="w-full rounded-lg border border-ink/15 bg-cream px-3 py-2 text-xs sm:text-sm focus:border-brand focus:outline-none"
                >
                  <option value="full">Lunas</option>
                  <option value="partial">DP 20%</option>
                </select>
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-ink mb-1">Jumlah Dibayar</label>
                <input
                  type="number"
                  value={editedData.paid_amount}
                  onChange={(e) => setEditedData({ ...editedData, paid_amount: e.target.value as string })}
                  min="0"
                  step="0.01"
                  className="w-full rounded-lg border border-ink/15 bg-cream px-3 py-2 text-xs sm:text-sm focus:border-brand focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-ink mb-1">Jatuh Tempo</label>
                <input
                  type="date"
                  value={editedData.due_date}
                  onChange={(e) => setEditedData({ ...editedData, due_date: e.target.value })}
                  min={new Date().toISOString().slice(0, 10)}
                  className="w-full rounded-lg border border-ink/15 bg-cream px-3 py-2 text-xs sm:text-sm focus:border-brand focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs sm:text-sm font-medium text-ink mb-1">Waktu Pengambilan</label>
                <input
                  type="datetime-local"
                  value={editedData.pickup_datetime}
                  onChange={(e) => setEditedData({ ...editedData, pickup_datetime: e.target.value })}
                  className="w-full rounded-lg border border-ink/15 bg-cream px-3 py-2 text-xs sm:text-sm focus:border-brand focus:outline-none"
                />
              </div>
            </div>
            <Button onClick={handleSaveEdit} disabled={isSaving}>
              {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        )}
        
        {saveMessage && <p className="mt-3 text-xs sm:text-sm text-ink-soft">{saveMessage}</p>}
      </section>

      {deleteConfirm && (
        <ConfirmDialog
          title="Hapus Pesanan"
          message={`Apakah Anda yakin ingin menghapus pesanan #${order?.order_id}? Tindakan ini tidak dapat dibatalkan.`}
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
