import { useState } from 'preact/hooks';
import { requestPasswordReset } from '../../models/authModel';
import { AuthLayout } from '../components/AuthLayout';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setMessage('Jika email terdaftar, tautan sudah dikirim.');
    } catch {
      setError('Gagal mengirim permintaan. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Lupa kata sandi"
      subtitle="Masukkan email akun Anda untuk menerima tautan pengaturan ulang."
      footer={
        <a href="/login" class="font-medium text-[var(--accent)] hover:underline">
          Kembali ke halaman masuk
        </a>
      }
    >
      <form onSubmit={handleSubmit} class="space-y-4">
        {message && (
          <p role="status" class="text-[14px] font-medium text-[var(--accent)]">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" class="text-[14px] text-[var(--danger)]">
            {error}
          </p>
        )}

        <div>
          <label for="forgot-email" class="block text-[14px] font-medium text-[var(--ink)] mb-1.5">
            Email
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onInput={(e) => setEmail((e.currentTarget as HTMLInputElement).value)}
            class="w-full h-[44px] px-3 rounded-[6px] border border-[var(--border-control)] bg-[var(--bg)] text-[16px] text-[var(--ink)]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          class="w-full h-[44px] rounded-[6px] bg-[var(--accent)] text-white text-[15px] font-medium hover:bg-[var(--accent-hover)] disabled:opacity-60 transition-colors"
        >
          {submitting ? 'Mengirim...' : 'Kirim tautan'}
        </button>
      </form>
    </AuthLayout>
  );
}
