import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Button, Input } from "../components/ui";

export function RegisterPage() {
  const { showToast } = useToast();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors({});
    setGeneralError(null);
    setIsSubmitting(true);

    try {
      const user = await register(name, email, password, passwordConfirmation);
      showToast("success", `Selamat datang, ${user.name}!`);
      navigate("/menu", { replace: true });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 422) {
        const data = err.response.data as { errors?: Record<string, string[]> };
        const fieldErrors: Record<string, string> = {};
        for (const [field, messages] of Object.entries(data.errors ?? {})) {
          fieldErrors[field] = messages[0];
        }
        setErrors(fieldErrors);
      } else {
        setGeneralError("Gagal mendaftar. Silakan coba lagi.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl font-bold text-ink">Daftar</h1>
      <p className="mt-2 text-sm text-ink-soft">Buat akun untuk mulai memesan di Dapur Neka.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-2xl border border-ink/10 bg-cream p-6">
        <Input label="Nama" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} required />
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />
        <Input
          label="Kata Sandi"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          required
        />
        <Input
          label="Konfirmasi Kata Sandi"
          type="password"
          value={passwordConfirmation}
          onChange={(e) => setPasswordConfirmation(e.target.value)}
          required
        />
        {generalError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{generalError}</p>}
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Memproses..." : "Daftar"}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-ink-soft">
        Sudah punya akun?{" "}
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Masuk
        </Link>
      </p>
    </div>
  );
}
