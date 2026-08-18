export function formatRupiah(value: number | string): string {
  const amount = typeof value === "string" ? parseFloat(value) : value;

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

const STATUS_LABELS: Record<string, string> = {
  pending: "Menunggu Pembayaran", 
  partially_paid: "Dibayar Sebagian",
  paid: "Lunas",
  cancelled: "Dibatalkan",
  failed: "Gagal",
};

export function orderStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}
