import { useState } from 'preact/hooks';
import type { ApiError, MeResponse } from '../../models/authModel';
import { AuthLayout } from '../components/AuthLayout';
import { GoogleButton } from '../components/GoogleButton';

interface LoginPageProps {
  onLogin: (email: string, password: string) => Promise<MeResponse>;
  onSuccess: (me: MeResponse) => void;
}

export function LoginPage({ onLogin, onSuccess }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const me = await onLogin(email, password);
      onSuccess(me);
    } catch (err) {
      const apiErr = err as ApiError;
      if (apiErr.status === 403) {
        setError('Akun ini dinonaktifkan.');
      } else {
        setError(apiErr.message || 'Email atau kata sandi salah.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Masuk ke CVKita"
      subtitle="Lanjutkan kelola profil atau lowongan usaha Anda."
      footer={
        <span>
          Belum punya akun?{' '}
          <a href="/register" class="font-medium text-[var(--accent)] hover:underline">
            Daftar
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
          <label for="login-email" class="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onInput={(e) => setEmail((e.currentTarget as HTMLInputElement).value)}
            class="w-full h-[44px] px-3 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg)] text-[16px] text-[var(--ink)]"
          />
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label for="login-password" class="block text-[14px] font-medium text-[var(--ink)]">
              Kata sandi
            </label>
            <a href="/forgot-password" class="text-[14px] text-[var(--accent)] hover:underline">
              Lupa sandi?
            </a>
          </div>
          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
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
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
    </AuthLayout>
  );
}
