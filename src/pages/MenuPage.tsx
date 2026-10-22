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

const CACHE_KEY = "dn_products_cache";
const CACHE_DURATION = 5 * 60 * 1000;

function getCachedProducts(): Product[] | null {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    
    const { data, timestamp } = JSON.parse(cached);
    const now = Date.now();
    
    if (now - timestamp > CACHE_DURATION) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }
    
    return data;
  } catch {
    return null;
  }
}

function setCachedProducts(products: Product[]): void {
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({
      data: products,
      timestamp: Date.now(),
    }));
  } catch {
    // Ignore storage errors
  }
}

function clearProductsCache(): void {
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export { clearProductsCache };

export function MenuPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const { items, totalItems, totalPrice, addItem } = useCart();

  const load = useCallback((forceRefresh = false) => {
    if (!forceRefresh) {
      const cached = getCachedProducts();
      if (cached) {
        setProducts(cached);
        setIsLoading(false);
        return;
      }
    }

    setIsLoading(true);
    setError(null);
    fetchProducts()
      .then((data) => {
        setProducts(data);
        setCachedProducts(data);
      })
      .catch(() => setError("Gagal memuat menu. Periksa koneksi Anda."))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredBySearch = products.filter((product) => {
    return product.name.toLowerCase().includes(search.toLowerCase());
  }).sort((a, b) => {
    if (a.stock > 0 && b.stock <= 0) return -1;
    if (a.stock <= 0 && b.stock > 0) return 1;
    return 0;
  });

  const groupedByCategory = CATEGORIES.reduce((acc, cat) => {
    const categoryProducts = filteredBySearch.filter(p => p.category === cat.value);
    if (categoryProducts.length > 0) {
      acc[cat.value] = categoryProducts;
    }
    return acc;
  }, {} as Record<ProductCategory, Product[]>);

  function handleScroll(e: React.MouseEvent<HTMLAnchorElement>, category: ProductCategory) {
    e.preventDefault();
    const element = document.getElementById(`category-${category}`);
    if (element) {
      const y = element.getBoundingClientRect().top + window.pageYOffset - 100;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  }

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
        <div className="flex gap-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari menu..."
            className="w-full rounded-lg border border-ink/15 bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-brand sm:w-48"
            aria-label="Cari menu"
          />
          <button
            onClick={() => load(true)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-ink/15 bg-cream text-ink hover:bg-brand hover:text-cream hover:border-brand transition-all"
            aria-label="Refresh menu"
            title="Refresh menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
              <path d="M16 21h5v-5"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="mb-4 sm:mb-6 overflow-x-auto pb-2">
        <div className="flex gap-2 sticky top-0 z-10">
          {CATEGORIES.map((cat) => (
            <a
              key={cat.value}
              href={`#category-${cat.value}`}
              onClick={(e) => handleScroll(e, cat.value)}
              className="shrink-0 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium transition-all duration-300 bg-cream text-ink-soft hover:bg-brand hover:text-cream border border-ink/15 hover:border-brand shadow-sm hover:shadow-md"
            >
              {cat.label}
            </a>
          ))}
        </div>
      </div>

      {isLoading && <Spinner />}
      {error && <ErrorState message={error} onRetry={() => load(true)} />}
      {!isLoading && !error && filteredBySearch.length === 0 && (
        <EmptyState
          title="Menu tidak ditemukan"
          description="Coba kata kunci lain atau lihat kembali nanti — menu kami diperbarui setiap hari."
        />
      )}

      {!isLoading && !error && CATEGORIES.map((cat) => {
        const categoryProducts = groupedByCategory[cat.value];
        if (!categoryProducts || categoryProducts.length === 0) return null;

        return (
          <section key={cat.value} id={`category-${cat.value}`} className="mb-8 sm:mb-12 scroll-mt-24">
            <h2 className="mb-4 sm:mb-6 font-display text-xl sm:text-2xl font-bold text-ink">{cat.label}</h2>
            <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {categoryProducts.map((product) => (
                <ProductCard key={product.id} product={product} onAdd={handleAddToCart} />
              ))}
            </div>
          </section>
        );
      })}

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
