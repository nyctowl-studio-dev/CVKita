import { useEffect, useState } from 'preact/hooks';
import { type ApiError, confirmEmailVerification } from '../../models/authModel';
import { AuthLayout } from '../components/AuthLayout';

export function VerifyEmailPage() {
  const token = new URLSearchParams(window.location.search).get('token') ?? '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error',
  );
  const [message, setMessage] = useState(
    token ? 'Memverifikasi email Anda...' : 'Tautan verifikasi tidak valid.',
  );

  useEffect(() => {
    if (!token) return;
    let active = true;

    confirmEmailVerification(token)
      .then(() => {
        if (!active) return;
        setStatus('success');
        setMessage('Email Anda berhasil diverifikasi.');
      })
      .catch((err) => {
        if (!active) return;
        const apiErr = err as ApiError;
        setStatus('error');
        setMessage(apiErr.message || 'Tautan verifikasi tidak valid atau sudah kedaluwarsa.');
      });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <AuthLayout
      title="Verifikasi email"
      footer={
        <a href="/login" class="font-medium text-[var(--accent)] hover:underline">
          Ke halaman masuk
        </a>
      }
    >
      <p
        role="status"
        class={
          status === 'error'
            ? 'text-[16px] text-[var(--danger)]'
            : 'text-[16px] text-[var(--ink)]'
        }
      >
        {message}
      </p>
      {status === 'success' && (
        <a
          href="/dashboard"
          class="mt-6 w-full h-[44px] inline-flex items-center justify-center rounded-[6px] bg-[var(--accent)] text-white text-[15px] font-medium hover:bg-[var(--accent-hover)]"
        >
          Lanjut ke dasbor
        </a>
      )}
    </AuthLayout>
  );
}
