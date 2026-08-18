interface QuantitySelectorProps {
  quantity: number;
  max: number;
  onChange: (quantity: number) => void;
}

export function QuantitySelector({ quantity, max, onChange }: QuantitySelectorProps) {
  return (
    <div className="inline-flex items-center rounded-lg border border-ink/15 bg-cream">
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        className="px-3 py-1.5 text-lg font-semibold text-ink-soft hover:text-brand"
        aria-label="Kurangi jumlah"
      >
        −
      </button>
      <span className="min-w-8 text-center text-sm font-semibold text-ink">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= max}
        className="px-3 py-1.5 text-lg font-semibold text-ink-soft hover:text-brand disabled:opacity-30"
        aria-label="Tambah jumlah"
      >
        +
      </button>
    </div>
  );
}
