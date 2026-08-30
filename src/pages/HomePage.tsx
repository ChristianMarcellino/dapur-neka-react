import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import hero from "../assets/hero.png";
import type { Product } from "../types";
import { fetchProducts } from "../services/products";
import { ProductCard } from "../components/ProductCard";
import { useCart } from "../contexts/CartContext";

export function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const { addItem } = useCart();

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const products = await fetchProducts();
        setFeatured(products.filter((p) => p.stock > 0).slice(0, 3));
      } catch {
        setFeatured([]);
      }
    };
    loadFeatured();
  }, []);

  return (
    <div>
      <section className="bg-cream">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-4 py-16 md:flex-row md:py-24">
          <div className="flex-1 text-center md:text-left">
            <p className="mb-3 text-sm font-semibold tracking-widest text-olive uppercase">
              Masakan Rumahan Nusantara
            </p>
            <h1 className="font-display text-4xl leading-tight font-bold text-ink md:text-5xl">
              Rasa rumah, <span className="text-brand">diantar ke meja Anda</span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-ink-soft md:mx-0">
              Dapur Neka menyajikan hidangan Indonesia yang dimasak setiap hari dengan bumbu segar.
              Pesan online, bayar penuh atau setengah dulu — sisanya belakangan.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start sm:justify-center">
              <Link
                to="/menu"
                className="rounded-lg bg-brand px-7 py-3 text-sm font-semibold text-cream hover:bg-brand-dark"
              >
                Lihat Menu
              </Link>
              <Link
                to="/tentang-kami"
                className="rounded-lg border border-ink/15 px-7 py-3 text-sm font-semibold text-ink hover:border-brand hover:text-brand"
              >
                Tentang Kami
              </Link>
            </div>
          </div>
          <div className="flex flex-1 justify-center">
            <img
              src={hero}
              alt="Hidangan andalan Dapur Neka"
              className="w-64 rounded-3xl md:w-80"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-bold text-ink">Menu Andalan</h2>
            <p className="mt-1 text-sm text-ink-soft">Paling sering dipesan pelanggan kami.</p>
          </div>
          <Link to="/menu" className="text-sm font-semibold text-brand hover:text-brand-dark">
            Semua menu →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} onAdd={addItem} />
          ))}
        </div>
      </section>

      <section className="bg-olive-light">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:grid-cols-3">
          {[
            { title: "Dimasak Setiap Hari", body: "Bahan segar dari pasar, dimasak pagi hari sebelum dijual." },
            { title: "Bayar Fleksibel", body: "Bayar penuh sekarang, atau 50% dulu dan sisanya sebelum jatuh tempo." },
            { title: "Pembayaran Aman", body: "Transaksi diproses Xendit dengan berbagai metode pembayaran." },
          ].map((item) => (
            <div key={item.title}>
              <h3 className="font-display text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm text-ink-soft">{item.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
