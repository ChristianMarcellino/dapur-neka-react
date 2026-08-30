import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchProducts } from "../services/products";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useToast } from "../contexts/ToastContext";
import { formatRupiah } from "../utils/format";
import { Button, EmptyState } from "../components/ui";
import { QuantitySelector } from "../components/QuantitySelector";
import { dishEmoji } from "../components/ProductCard";

export function CartPage() {
  const { showToast } = useToast();
  const { items, totalItems, totalPrice, updateQuantity, removeItem, validateAndUpdateItems } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (items.length === 0) return;
    const validateCart = async () => {
      try {
        const products = await fetchProducts();
        validateAndUpdateItems(products);
      } catch {
        // Silent fail on validation
      }
    };
    validateCart();
  }, [items.length, validateAndUpdateItems]);

  function handleRemove(productId: number, productName: string) {
    removeItem(productId);
    showToast("info", `${productName} dihapus dari keranjang`);
  }

  function goToCheckout() {
    navigate(isAuthenticated ? "/checkout" : "/login", {
      state: !isAuthenticated ? { from: "/checkout" } : undefined,
    });
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="mb-6 font-display text-3xl font-bold text-ink">Keranjang</h1>
        <EmptyState
          title="Keranjang Anda kosong"
          description="Belum ada hidangan yang dipilih. Yuk, lihat menu kami hari ini!"
          action={
            <Link
              to="/menu"
              className="inline-block rounded-lg bg-brand px-6 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark"
            >
              Lihat Menu
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 pb-32 md:pb-12">
      <h1 className="mb-6 font-display text-3xl font-bold text-ink">Keranjang</h1>

      <ul className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-cream">
        {items.map((item) => (
          <li key={item.product.id} className="flex items-center gap-4 p-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand-light text-3xl">
              <span role="img">{dishEmoji(item.product.id)}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-base font-semibold text-ink">{item.product.name}</p>
              <p className="text-sm text-ink-soft">{formatRupiah(item.product.price)}</p>
              <div className="mt-2 flex items-center gap-3">
                <QuantitySelector
                  quantity={item.quantity}
                  max={item.product.stock}
                  onChange={(q) => updateQuantity(item.product.id, q)}
                />
                <button
                  type="button"
                  onClick={() => handleRemove(item.product.id, item.product.name)}
                  className="text-xs font-medium text-red-700 hover:underline"
                >
                  Hapus
                </button>
              </div>
            </div>
            <p className="shrink-0 text-sm font-bold text-ink">
              {formatRupiah(parseFloat(item.product.price) * item.quantity)}
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-6 hidden items-center justify-between rounded-2xl border border-ink/10 bg-cream p-5 md:flex">
        <div>
          <p className="text-sm text-ink-soft">{totalItems} item</p>
          <p className="text-xl font-bold text-ink">{formatRupiah(totalPrice)}</p>
        </div>
        <Button onClick={goToCheckout}>Lanjut ke Checkout</Button>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream p-4 md:hidden">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div>
            <p className="text-xs text-ink-soft">{totalItems} item</p>
            <p className="text-lg font-bold text-ink">{formatRupiah(totalPrice)}</p>
          </div>
          <Button onClick={goToCheckout} className="flex-1 max-w-56">
            Lanjut ke Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}
