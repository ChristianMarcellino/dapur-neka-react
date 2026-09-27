import { Link } from "react-router-dom";
import type { Product } from "../types";
import { formatRupiah } from "../utils/format";
import { Button } from "./ui";
import { useToast } from "../contexts/ToastContext";

const DISH_EMOJI = ["🍛", "🍗", "🍚", "🥘", "🍹", "🍜", "🥗", "🍢"];

export function dishEmoji(productId: number): string {
  return DISH_EMOJI[productId % DISH_EMOJI.length];
}

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => { success: boolean; message?: string };
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  const { showToast } = useToast();
  const outOfStock = product.stock <= 0;

  function handleAdd() {
    const result = onAdd(product);
    if (!result.success && result.message) {
      showToast("error", result.message);
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-sm transition-shadow hover:shadow-md">
      <Link
        to={`/menu/${product.id}`}
        className="flex h-36 items-center justify-center bg-brand-light text-6xl transition-transform group-hover:scale-105 overflow-hidden"
        aria-label={product.name}
      >
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <span role="img">{dishEmoji(product.id)}</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/menu/${product.id}`} className="font-display text-lg font-semibold text-ink hover:text-brand">
            {product.name}
          </Link>
          
            <span className="shrink-0 rounded-full bg-ink/10 px-2.5 py-1 text-xs font-semibold text-ink-soft">
              {product.stock <= 0 ? "Habis" : product.stock + " tersisa"}
            </span>
        </div>
        {product.description && (
          <p className="line-clamp-2 text-sm text-ink-soft">{product.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-base font-bold text-brand">{formatRupiah(product.price)}</span>
          <Button
            onClick={handleAdd}
            disabled={outOfStock}
            className="!px-4 !py-2"
            aria-label={`Tambah ${product.name} ke keranjang`}
          >
            + Tambah
          </Button>
        </div>
      </div>
    </article>
  );
}
