"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  dismissToast,
  getErrorToasts,
  getServerErrorToasts,
  installGlobalErrorReporting,
  subscribeToErrorToasts
} from "@/lib/error-toasts";

export function ToastHost() {
  const toasts = useSyncExternalStore(subscribeToErrorToasts, getErrorToasts, getServerErrorToasts);

  useEffect(() => {
    installGlobalErrorReporting();
  }, []);

  if (!toasts.length) return null;

  return (
    <div className="toast-stack" aria-live="assertive" aria-atomic="false">
      {toasts.map((toast) => (
        <div className="toast" key={toast.id} role="alert">
          <span className="toast-mark" aria-hidden="true">!</span>
          <p className="toast-message">{toast.message}</p>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Masquer ce message"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
