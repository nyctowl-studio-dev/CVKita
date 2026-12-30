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
          <a href="/register" class="text-link">
            Daftar
          </a>
        </span>
      }
    >
      <GoogleButton />

      <div class="auth-divider">
        <span>atau</span>
      </div>

      <form onSubmit={handleSubmit} class="auth-form" noValidate>
        {error && (
          <p role="alert" class="auth-error">
            {error}
          </p>
        )}

        <div class="auth-field">
          <label for="login-email" class="auth-label">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onInput={(e) => setEmail((e.currentTarget as HTMLInputElement).value)}
            class="auth-input"
          />
        </div>

        <div class="auth-field">
          <div class="auth-label-row">
            <label for="login-password" class="auth-label">
              Kata sandi
            </label>
            <a href="/forgot-password" class="text-link">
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
            class="auth-input"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          class="btn btn-primary auth-btn-full"
        >
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
    </AuthLayout>
  );
}
