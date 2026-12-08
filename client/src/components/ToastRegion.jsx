import { X } from 'lucide-react';

export function ToastRegion({ toasts, hiddenByModal, onDismiss }) {
  if (hiddenByModal || toasts.length === 0) {
    return <div role="region" aria-label="Notifications" aria-live="polite" className="toast-region" />;
  }

  return (
    <div role="region" aria-label="Notifications" aria-live="polite" className="toast-region">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast-item ${
            toast.type === 'error' ? 'toast-item--error' : 'toast-item--success'
          }`}
        >
          <div>
            <strong style={{ display: 'block', fontSize: '0.9rem' }}>{toast.title}</strong>
            {toast.message && (
              <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{toast.message}</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={() => onDismiss(toast.id)}
            aria-label={`Dismiss notification: ${toast.title}`}
            style={{ minBlockSize: '32px', minInlineSize: '32px' }}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
