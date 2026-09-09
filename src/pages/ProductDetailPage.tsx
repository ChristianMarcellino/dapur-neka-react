import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { Product } from "../types";
import { fetchProduct } from "../services/products";
import { formatRupiah } from "../utils/format";
import { Button, ErrorState, Spinner } from "../components/ui";
import { QuantitySelector } from "../components/QuantitySelector";
import { dishEmoji } from "../components/ProductCard";
import { useCart } from "../contexts/CartContext";

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!id) return;
    const loadProduct = async () => {
      setIsLoading(true);
      try {
        const data = await fetchProduct(Number(id));
        setProduct(data);
      } catch {
        setError("Menu tidak ditemukan.");
      } finally {
        setIsLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (isLoading) return <Spinner />;
  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <ErrorState message={error ?? "Menu tidak ditemukan."} />
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/menu" className="text-sm font-medium text-ink-soft hover:text-brand">
        ← Kembali ke menu
      </Link>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="flex h-72 items-center justify-center rounded-3xl bg-brand-light text-8xl">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <span role="img">{dishEmoji(product.id)}</span>
          )}
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">{product.name}</h1>
          <p className="mt-2 text-2xl font-bold text-brand">{formatRupiah(product.price)}</p>
          {product.description && <p className="mt-4 text-ink-soft">{product.description}</p>}
          <p className="mt-4 text-sm text-ink-soft">
            {outOfStock ? (
              <span className="font-semibold text-red-700">Stok habis</span>
            ) : (
              <>Tersedia: <span className="font-semibold text-ink">{product.stock} porsi</span></>
            )}
          </p>

          {!outOfStock && (
            <div className="mt-6 flex items-center gap-4">
              <QuantitySelector quantity={quantity} max={product.stock} onChange={(q) => setQuantity(Math.max(1, q))} />
              <Button
                onClick={() => {
                  addItem(product, quantity);
                  navigate("/cart");
                }}
              >
                Tambah ke Keranjang
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
