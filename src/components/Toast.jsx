import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext({ toast: () => {}, announce: () => {} });

// useToast() -> { toast(message, { type: 'info'|'success'|'error', duration }), announce(message) }
// announce() only updates the polite aria-live region (data-testid="live-region"), no visual toast.
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [live, setLive] = useState('');
  const id = useRef(0);

  const dismiss = useCallback((tid) => setToasts((t) => t.filter((x) => x.id !== tid)), []);
  const toast = useCallback((message, { type = 'info', duration = 3500 } = {}) => {
    const tid = ++id.current;
    setToasts((t) => [...t.slice(-3), { id: tid, message, type }]);
    if (duration) setTimeout(() => dismiss(tid), duration);
    return tid;
  }, [dismiss]);
  const announce = useCallback((message) => {
    setLive('');
    setTimeout(() => setLive(message), 30); // re-set so repeated identical messages are re-announced
  }, []);
  const value = useMemo(() => ({ toast, announce, dismiss }), [toast, announce, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true" id="live-region" data-testid="live-region">{live}</div>
      <div className="toast-region" data-testid="toast-region" aria-live="off">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.type}`} data-testid="toast">
            <span>{t.message}</span>
            <button type="button" className="toast__close" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}>×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export const useToast = () => useContext(ToastContext);
