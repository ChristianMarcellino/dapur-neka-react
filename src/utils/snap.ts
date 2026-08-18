export interface SnapCallbacks {
  onSuccess?: () => void;
  onPending?: () => void;
  onError?: () => void;
  onClose?: () => void;
}

export function paySnap(token: string, callbacks: SnapCallbacks): void {
  if (typeof window.snap === "undefined") {
    alert("Layanan pembayaran belum siap. Silakan muat ulang halaman.");
    return;
  }

  window.snap.pay(token, {
    onSuccess: () => callbacks.onSuccess?.(),
    onPending: () => callbacks.onPending?.(),
    onError: () => callbacks.onError?.(),
    onClose: () => callbacks.onClose?.(),
  });
}
