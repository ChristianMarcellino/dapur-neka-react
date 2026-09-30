import { useState } from "react";
import type { Product } from "../types";
import { formatRupiah } from "../utils/format";
import { useToast } from "../contexts/ToastContext";
import { useCart } from "../contexts/CartContext";

const DISH_EMOJI = ["🍛", "🍗", "🍚", "🥘", "🍹", "🍜", "🥗", "🍢"];

export function dishEmoji(productId: number): string {
  return DISH_EMOJI[productId % DISH_EMOJI.length];
}

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product, quantity: number) => { success: boolean; message?: string };
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  const { showToast } = useToast();
  const { items, updateQuantity, removeItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const outOfStock = product.stock <= 0;

  const cartItem = items.find(item => item.product.id === product.id);
  const isInCart = !!cartItem;
  const currentQuantity = cartItem?.quantity || 1;

  function handleQuantityChange(value: string) {
    const numValue = parseInt(value, 10);
    if (isNaN(numValue) || numValue < 1) {
      updateQuantity(product.id, 1);
      return;
    }
    if (numValue > product.stock) {
      showToast("error", `Stok tidak mencukupi. Maksimal ${product.stock} item.`);
      updateQuantity(product.id, product.stock);
      return;
    }
    updateQuantity(product.id, numValue);
  }

  function handleDecrease() {
    if (currentQuantity > 1) {
      updateQuantity(product.id, currentQuantity - 1);
    } else {
      removeItem(product.id);
    }
  }

  function handleIncrease() {
    if (currentQuantity < product.stock) {
      updateQuantity(product.id, currentQuantity + 1);
    } else {
      showToast("error", `Stok tidak mencukupi. Maksimal ${product.stock} item.`);
    }
  }

  function handleAdd() {
    const result = onAdd(product, quantity);
    if (result.success) {
      setQuantity(1);
    } else if (result.message) {
      showToast("error", result.message);
    }
  }

  return (
    <div className="flex gap-3 sm:gap-4 rounded-2xl border border-ink/10 bg-cream p-3 sm:p-4 shadow-sm">
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <h3 className="font-display text-sm sm:text-base font-semibold text-ink truncate">{product.name}</h3>
          {product.description ? (
            <p className="mt-1 text-xs sm:text-sm text-ink-soft line-clamp-4 h-16 sm:h-20">{product.description}</p>
          ) : (
            <div className="mt-1 h-16 sm:h-20"></div>
          )}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <span className="text-base sm:text-lg font-bold text-brand">{formatRupiah(product.price)}</span>
          <span className="text-xs text-ink-soft">
            {product.stock <= 0 ? "Habis" : `${product.stock} tersedia`}
          </span>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:gap-4 shrink-0 w-24 sm:w-32">
        <div className="flex h-24 w-24 sm:h-32 sm:w-32 shrink-0 items-center justify-center rounded-xl bg-brand-light overflow-hidden">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <span role="img" className="text-4xl sm:text-5xl">{dishEmoji(product.id)}</span>
          )}
        </div>
        <div className="flex items-center justify-end shrink-0">
          {isInCart ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleDecrease}
                disabled={outOfStock}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink/10 text-ink hover:bg-ink/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max={product.stock}
                value={currentQuantity}
                onChange={(e) => handleQuantityChange(e.target.value)}
                disabled={outOfStock}
                className="w-14 sm:w-16 h-8 text-center rounded-lg border border-ink/15 bg-cream text-sm font-medium text-ink focus:border-brand focus:outline-none disabled:opacity-50"
              />
              <button
                onClick={handleIncrease}
                disabled={currentQuantity >= product.stock || outOfStock}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink/10 text-ink hover:bg-ink/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              disabled={outOfStock}
              className="rounded-lg bg-brand px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-cream hover:bg-brand-dark disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {outOfStock ? "Habis" : "Tambah"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
