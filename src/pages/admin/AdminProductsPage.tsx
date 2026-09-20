import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Product } from "../../types";
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
  updateProductStock,
} from "../../services/products";
import type { ProductPayload } from "../../services/products";
import { formatRupiah } from "../../utils/format";
import { useToast } from "../../contexts/ToastContext";
import { Button, ConfirmDialog, ErrorState, Input, Modal, Spinner } from "../../components/ui";

interface ProductFormState {
  name: string;
  category: string;
  description: string;
  image_url: string;
  image_file: File | null;
  price: string;
  stock: string;
}

const EMPTY_FORM: ProductFormState = { name: "", category: "sarapan", description: "", image_url: "", image_file: null, price: "", stock: "" };

export function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [stockEditing, setStockEditing] = useState<Product | null>(null);
  const [stockValue, setStockValue] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = useCallback(() => {
    setIsLoading(true);
    setError(null);
    fetchProducts()
      .then(setProducts)
      .catch(() => setError("Gagal memuat produk."))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setSaveError(null);
    setFormOpen(true);
  }

  function openEdit(product: Product) {
    setEditing(product);
    setForm({
      name: product.name,
      category: product.category,
      description: product.description ?? "",
      image_url: product.image_url ?? "",
      image_file: null,
      price: String(parseFloat(product.price)),
      stock: String(product.stock),
    });
    setSaveError(null);
    setFormOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsSaving(true);
    setSaveError(null);

    let imageUrl = form.image_url || null;
    
    if (form.image_file) {
      const reader = new FileReader();
      imageUrl = await new Promise<string>((resolve) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(form.image_file as File);
      });
    }

    const payload: ProductPayload = {
      name: form.name,
      category: form.category,
      description: form.description,
      image_url: imageUrl,
      price: parseFloat(form.price),
      stock: parseInt(form.stock, 10),
    };

    try {
      if (editing) {
        await updateProduct(editing.id, payload);
        showToast("success", "Produk berhasil diperbarui");
      } else {
        await createProduct(payload);
        showToast("success", "Produk berhasil ditambahkan");
      }
      setFormOpen(false);
      load();
    } catch {
      setSaveError("Gagal menyimpan produk. Periksa kembali isian Anda.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStockSubmit(event: FormEvent) {
    event.preventDefault();
    if (!stockEditing) return;
    setIsSaving(true);
    setSaveError(null);

    try {
      await updateProductStock(stockEditing.id, parseInt(stockValue, 10));
      showToast("success", "Stok berhasil diperbarui");
      setStockEditing(null);
      load();
    } catch {
      setSaveError("Gagal memperbarui stok.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteConfirm) return;
    setIsDeleting(true);

    try {
      await deleteProduct(deleteConfirm.id);
      showToast("success", "Produk berhasil dihapus");
      setDeleteConfirm(null);
      load();
    } catch {
      setSaveError("Gagal menghapus produk.");
    } finally {
      setIsDeleting(false);
    }
  }

  if (isLoading) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const filtered = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="font-display text-3xl font-bold text-ink">Produk</h1>
        <div className="flex items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk..."
            className="w-full rounded-lg border border-ink/15 bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-brand sm:w-64"
            aria-label="Cari produk"
          />
          <Button onClick={openCreate}>+ Produk Baru</Button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/10 bg-cream">
        <table className="w-full min-w-130 text-left text-sm">
          <thead className="border-b border-ink/10 text-xs text-ink-soft uppercase">
            <tr>
              <th className="px-4 py-3">Gambar</th>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Harga</th>
              <th className="px-4 py-3">Stok</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {filtered.map((product) => (
              <tr key={product.id}>
                <td className="px-4 py-3">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="h-12 w-12 rounded-lg object-cover" />
                  ) : (
                    <div className="h-12 w-12 rounded-lg bg-ink/10 flex items-center justify-center text-ink-soft text-xs">
                      No Image
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{product.name}</p>
                  {product.description && (
                    <p className="line-clamp-1 max-w-xs text-xs text-ink-soft">{product.description}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center rounded-full bg-brand-light/50 px-2.5 py-0.5 text-xs font-medium text-brand capitalize">
                    {product.category.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium text-ink">{formatRupiah(product.price)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`font-bold ${
                      product.stock === 0
                        ? "text-red-700"
                        : product.stock <= 5
                          ? "text-amber-700"
                          : "text-ink"
                    }`}
                  >
                    {product.stock}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <Button variant="secondary" className="!px-3 !py-1.5 text-xs" onClick={() => openEdit(product)}>
                      Ubah
                    </Button>
                    <Button
                      variant="ghost"
                      className="!px-3 !py-1.5 text-xs"
                      onClick={() => {
                        setStockEditing(product);
                        setStockValue(String(product.stock));
                        setSaveError(null);
                      }}
                    >
                      Stok
                    </Button>
                    <Button
                      variant="danger"
                      className="!px-3 !py-1.5 text-xs"
                      onClick={() => {
                        setDeleteConfirm(product);
                        setSaveError(null);
                      }}
                    >
                      Hapus
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {formOpen && (
        <Modal title={editing ? "Ubah Produk" : "Produk Baru"} onClose={() => setFormOpen(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nama"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Kategori</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-ink/15 bg-cream px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                required
              >
                <option value="bakery">Bakery</option>
                <option value="sarapan">Sarapan</option>
                <option value="frozen_food">Frozen Food</option>
                <option value="catering">Catering</option>
              </select>
            </div>
            <Input
              label="Deskripsi"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Gambar Produk</label>
              <div className="space-y-3">
                <Input
                  label="URL Gambar"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
                <div className="flex items-center gap-2">
                  <span className="text-sm text-ink-soft">atau</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setForm({ ...form, image_file: file, image_url: file.name });
                      }
                    }}
                    className="
                      block w-full text-sm text-gray-500
                      border border-gray-200 rounded-xl
                      bg-gray-50
                      cursor-pointer
                      transition-colors
                      hover:bg-gray-100
                      focus:outline-none focus:ring-2 focus:ring-orange-500/30
                      focus:border-orange-500
                      file:mr-4
                      file:py-3
                      file:px-5
                      file:border-0
                      file:border-r
                      file:border-gray-200
                      file:bg-white
                      file:text-sm
                      file:font-semibold
                      file:text-gray-700
                      hover:file:bg-gray-50
                    "
                  />
                </div>
                {form.image_url && !form.image_url.startsWith('data:') && (
                  <img 
                    src={form.image_url} 
                    alt="Preview" 
                    className="h-32 w-32 rounded-lg object-cover border border-ink/10"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                )}
                {form.image_file && (
                  <img 
                    src={URL.createObjectURL(form.image_file)} 
                    alt="Preview" 
                    className="h-32 w-32 rounded-lg object-cover border border-ink/10"
                  />
                )}
              </div>
            </div>
            <Input
              label="Harga (Rp)"
              type="number"
              min="0"
              step="100"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
            />
            <Input
              label="Stok"
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              required
            />
            {saveError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{saveError}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setFormOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {stockEditing && (
        <Modal title={`Stok — ${stockEditing.name}`} onClose={() => setStockEditing(null)}>
          <form onSubmit={handleStockSubmit} className="space-y-4">
            <Input
              label="Jumlah Stok"
              type="number"
              min="0"
              value={stockValue}
              onChange={(e) => setStockValue(e.target.value)}
              required
            />
            {saveError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{saveError}</p>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setStockEditing(null)}>
                Batal
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? "Menyimpan..." : "Perbarui Stok"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {deleteConfirm && (
        <ConfirmDialog
          title="Hapus Produk"
          message={`Apakah Anda yakin ingin menghapus "${deleteConfirm.name}"? Tindakan ini tidak dapat dibatalkan.`}
          confirmText="Hapus"
          cancelText="Batal"
          onConfirm={handleDelete}
          onCancel={() => setDeleteConfirm(null)}
          isConfirming={isDeleting}
        />
      )}
    </div>
  );
}
