import { useState } from 'preact/hooks';
import { type ApiError, confirmPasswordReset } from '../../models/authModel';
import { AuthLayout } from '../components/AuthLayout';

export function ResetPasswordPage() {
  const token = new URLSearchParams(window.location.search).get('token') ?? '';
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError('');
    if (!token) {
      setError('Tautan reset tidak valid.');
      return;
    }
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    setSubmitting(true);
    try {
      await confirmPasswordReset(token, password);
      setDone(true);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Tautan reset tidak valid atau sudah kedaluwarsa.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Atur ulang kata sandi"
      subtitle="Buat kata sandi baru minimal 8 karakter."
      footer={
        <a href="/login" class="font-medium text-[var(--accent)] hover:underline">
          Kembali ke halaman masuk
        </a>
      }
    >
      {done ? (
        <div class="space-y-4">
          <p role="status" class="text-[16px] text-[var(--ink)]">
            Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.
          </p>
          <a
            href="/login"
            class="w-full h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[var(--accent)] text-white text-[15px] font-medium hover:bg-[var(--accent-hover)]"
          >
            Masuk
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} class="space-y-4">
          {error && (
            <p role="alert" class="text-[14px] text-[var(--danger)]">
              {error}
            </p>
          )}

          <div>
            <label for="reset-password" class="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
              Kata sandi baru
            </label>
            <input
              id="reset-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onInput={(e) => setPassword((e.currentTarget as HTMLInputElement).value)}
              class="w-full h-[44px] px-3 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg)] text-[16px] text-[var(--ink)]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            class="w-full h-[44px] rounded-[6px] bg-[var(--accent)] text-white text-[15px] font-medium hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Menyimpan...' : 'Simpan kata sandi'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
