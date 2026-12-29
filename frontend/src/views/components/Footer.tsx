import type { BackendConnectionState } from '../../models/landingModel'
import { RefreshIcon } from './Icons'

interface FooterProps {
  connection: BackendConnectionState
  onRetryConnection: () => void
}

export function Footer({ connection, onRetryConnection }: FooterProps) {
  return (
    <footer class="site-footer">
      <div class="container footer-inner">
        <div>
          <strong class="font-serif" style={{ fontSize: '17px', fontWeight: 600 }}>
            CVKita
          </strong>
          <p class="mono-meta" style={{ margin: '4px 0 0' }}>
            Platform penghubung pelamar dan UMKM di Indonesia.
          </p>
        </div>

        <div class="footer-meta">
          {connection.status === 'loading' && (
            <span class="status-line" role="status">
              <span class="status-dot" aria-hidden="true" />
              <span class="mono-label">MEMERIKSA API</span>
            </span>
          )}

          {connection.status === 'connected' && (
            <span class="status-line" role="status" title={connection.message}>
              <span class="status-dot status-dot--accent" aria-hidden="true" />
              <span class="mono-label">API TERHUBUNG</span>
            </span>
          )}

          {connection.status === 'error' && (
            <span class="inline-error" role="alert">
              <span class="status-dot status-dot--danger" aria-hidden="true" />
              <span>API belum terhubung</span>
              <button
                type="button"
                class="btn-link"
                style={{ fontSize: '13px' }}
                onClick={onRetryConnection}
              >
                <RefreshIcon size={13} />
                <span>Coba lagi</span>
              </button>
            </span>
          )}

          <span class="mono-meta">© 2026 CVKita</span>
        </div>
      </div>
    </footer>
  )
}
