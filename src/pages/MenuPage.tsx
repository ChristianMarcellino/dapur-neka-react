import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Product, ProductCategory } from "../types";
import { fetchProducts } from "../services/products";
import { ProductCard } from "../components/ProductCard";
import { EmptyState, ErrorState, Spinner } from "../components/ui";
import { useCart } from "../contexts/CartContext";
import { formatRupiah } from "../utils/format";

const CATEGORIES: { value: ProductCategory; label: string }[] = [
  { value: "bakery", label: "Bakery" },
  { value: "sarapan", label: "Sarapan" },
  { value: "frozen_food", label: "Frozen Food" },
  { value: "catering", label: "Catering" },
];

export function MenuPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | "all">("all");
  const { items, totalItems, totalPrice, addItem } = useCart();

  const load = useCallback(() => {
    setIsLoading(true);
    setError(null);
    fetchProducts()
      .then(setProducts)
      .catch(() => setError("Gagal memuat menu. Periksa koneksi Anda."))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    // Sort by stock availability: available first, then out of stock
    if (a.stock > 0 && b.stock <= 0) return -1;
    if (a.stock <= 0 && b.stock > 0) return 1;
    return 0;
  });

  function handleAddToCart(product: Product, quantity: number) {
    return addItem(product, quantity);
  }

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-4 py-6 sm:py-10">
      <div className="mb-6 sm:mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Menu Kami</h1>
          <p className="mt-1 text-xs sm:text-sm text-ink-soft">Pilih hidangan favorit Anda hari ini.</p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari menu..."
          className="w-full rounded-lg border border-ink/15 bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-brand sm:w-64"
          aria-label="Cari menu"
        />
      </div>

      <div className="mb-4 sm:mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-colors ${
            selectedCategory === "all"
              ? "bg-brand text-cream"
              : "bg-cream text-ink-soft hover:bg-paper hover:text-ink"
          }`}
        >
          Semua
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`rounded-full px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-colors ${
              selectedCategory === cat.value
                ? "bg-brand text-cream"
                : "bg-cream text-ink-soft hover:bg-paper hover:text-ink"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {isLoading && <Spinner />}
      {error && <ErrorState message={error} onRetry={load} />}
      {!isLoading && !error && filtered.length === 0 && (
        <EmptyState
          title="Menu tidak ditemukan"
          description="Coba kata kunci lain atau lihat kembali nanti — menu kami diperbarui setiap hari."
        />
      )}

      <div className="grid gap-3 sm:gap-4 grid-cols-1">
        {filtered.map((product) => (
          <ProductCard key={product.id} product={product} onAdd={handleAddToCart} />
        ))}
      </div>

      {totalItems > 0 && (
        <Link
          to="/cart"
          className="mt-6 sm:mt-8 sticky bottom-4 rounded-xl bg-brand px-3 sm:px-4 py-2.5 sm:py-3 shadow-lg block hover:opacity-90 transition-opacity"
        >
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-cream">{totalItems} item</p>
              <p className="text-[10px] sm:text-xs text-cream/80 line-clamp-1">
                {items.map(item => item.product.name).join(", ")}
              </p>
            </div>
            <p className="text-base sm:text-lg font-bold text-cream shrink-0">{formatRupiah(totalPrice)}</p>
          </div>
        </Link>
      )}
    </div>
  );
}
