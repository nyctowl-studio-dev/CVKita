import { useState } from 'preact/hooks';
import type { ApiError, MeResponse } from '../../models/authModel';
import { AuthLayout } from '../components/AuthLayout';
import { GoogleButton } from '../components/GoogleButton';

interface RegisterPageProps {
  onRegister: (email: string, password: string) => Promise<MeResponse>;
  onSuccess: (me: MeResponse) => void;
}

export function RegisterPage({ onRegister, onSuccess }: RegisterPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const me = await onRegister(email, password);
      onSuccess(me);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Gagal membuat akun.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Buat akun CVKita"
      subtitle="Mulai bangun profil atau pasang lowongan UMKM Anda."
      footer={
        <span>
          Sudah punya akun?{' '}
          <a href="/login" class="font-medium text-[var(--accent)] hover:underline">
            Masuk
          </a>
        </span>
      }
    >
      <GoogleButton />

      <div class="my-6 flex items-center gap-3 text-[14px] text-[var(--ink-secondary)]">
        <div class="h-px flex-1 bg-[var(--border)]" />
        <span>atau</span>
        <div class="h-px flex-1 bg-[var(--border)]" />
      </div>

      <form onSubmit={handleSubmit} class="space-y-4" noValidate>
        {error && (
          <p role="alert" class="text-[14px] text-[var(--danger)]">
            {error}
          </p>
        )}

        <div>
          <label for="register-email" class="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
            Email
          </label>
          <input
            id="register-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onInput={(e) => setEmail((e.currentTarget as HTMLInputElement).value)}
            class="w-full h-[44px] px-3 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg)] text-[16px] text-[var(--ink)]"
          />
        </div>

        <div>
          <label for="register-password" class="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
            Kata sandi
          </label>
          <input
            id="register-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            aria-describedby="register-password-help"
            value={password}
            onInput={(e) => setPassword((e.currentTarget as HTMLInputElement).value)}
            class="w-full h-[44px] px-3 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg)] text-[16px] text-[var(--ink)]"
          />
          <p id="register-password-help" class="mt-1 text-[14px] text-[var(--ink-secondary)]">
            Minimal 8 karakter.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting}
          class="w-full h-[44px] rounded-[6px] bg-[var(--accent)] text-white text-[15px] font-medium hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Membuat akun...' : 'Daftar'}
        </button>
      </form>
    </AuthLayout>
  );
}
