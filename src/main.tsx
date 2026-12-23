import React from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';
import { installPerfDiagnostics } from './utils/canvasPerf';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class RootErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error) {
    console.error('RHS School Whiteboard error:', error);
  }

  handleResetStorageAndReload = async () => {
    try {
      window.localStorage.removeItem('rhs_school_board_fallback_v1');
      if ('indexedDB' in window) {
        window.indexedDB.deleteDatabase('rhs_school_board_db');
      }
    } catch {
      // ignore storage cleanup failure
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-[100dvh] w-full flex items-center justify-center bg-slate-50 text-slate-900 p-6"
        >
          <div className="max-w-md w-full rounded-3xl bg-white border border-slate-200 shadow-xl p-6 text-center space-y-4">
            <div className="text-4xl">🎨</div>
            <h2 className="text-lg font-extrabold">حدث عطل غير متوقع في عرض السبورة</h2>
            <p className="text-xs text-slate-500 font-semibold break-words">
              {this.state.message}
            </p>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 py-2.5 px-4 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold"
              >
                إعادة تحميل السبورة
              </button>
              <button
                type="button"
                onClick={this.handleResetStorageAndReload}
                className="flex-1 py-2.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold"
              >
                فتح صفحة جديدة
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

if (typeof window !== 'undefined') {
  const gmpWin = window as Window & { gm_authFailure?: () => void; __gmpQuotaTapped?: boolean };
  const notifyQuotaExceeded = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };

  gmpWin.gm_authFailure = () => {
    notifyQuotaExceeded();
  };

  if (!gmpWin.__gmpQuotaTapped) {
    gmpWin.__gmpQuotaTapped = true;
    const origConsoleError = console.error.bind(console);
    const origConsoleInfo = console.info.bind(console);
    let inTap = false;
    console.error = (...args: unknown[]) => {
      const text = args
        .map((a) => (typeof a === 'string' ? a : a instanceof Error ? a.message : ''))
        .join(' ');
      // MediaPipe / TFLite WASM writes benign C++ INFO lines to stderr (console.error)
      if (/INFO:\s*Created TensorFlow Lite XNNPACK delegate for CPU/i.test(text)) {
        try {
          origConsoleInfo(...args);
        } catch {
          // Ignore info logging errors
        }
        return;
      }
      origConsoleError(...args);
      if (inTap) return;
      inTap = true;
      try {
        if (/OverQuotaMapError|QuotaExceededError|Google Maps JavaScript API error:.*Quota/i.test(text)) {
          notifyQuotaExceeded();
        }
      } catch {
        // Ignore inspection errors
      } finally {
        inTap = false;
      }
    };
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  );
}
installPerfDiagnostics();

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (import.meta.env.PROD) {
    try {
      registerSW({
        immediate: true,
        onRegisterError() {
          // Ignore SW registration issues inside restricted iframe previews
        },
      });
    } catch {
      // Ignore SW setup errors
    }
  } else {
    try {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => {
          for (const reg of regs) {
            void reg.unregister().catch(() => {});
          }
        })
        .catch(() => {
          // Ignore SW cleanup errors
        });
    } catch {
      // Ignore synchronous SW access errors in restricted iframes
    }
  }
}
