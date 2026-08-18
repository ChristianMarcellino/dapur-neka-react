import { Link } from "react-router-dom";
import hero from "../assets/hero.png";

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="mb-3 text-sm font-semibold tracking-widest text-olive uppercase">Tentang Kami</p>
          <h1 className="font-display text-4xl font-bold text-ink">Dapur Neka</h1>
          <p className="mt-4 text-ink-soft">
            Dapur Neka lahir dari dapur keluarga — resep turun-temurun yang dimasak dengan bumbu
            segar setiap hari. Kami percaya makanan rumahan yang baik harus mudah dipesan, tanpa
            antre dan tanpa ribet.
          </p>
          <p className="mt-4 text-ink-soft">
            Melalui pemesanan online, Anda bisa memilih menu, membayar penuh atau setengah dulu,
            dan kami siapkan pesanan Anda dengan penuh perhatian.
          </p>
          <Link
            to="/menu"
            className="mt-8 inline-block rounded-lg bg-brand px-7 py-3 text-sm font-semibold text-cream hover:bg-brand-dark"
          >
            Jelajahi Menu
          </Link>
        </div>
        <img src={hero} alt="Hidangan Dapur Neka" className="mx-auto w-64 rounded-3xl md:w-80" />
      </div>
    </div>
  );
}
