import React from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

/** Pelindung global ala platform studio agar galat tak terduga tidak pernah memunculkan layar putih/hitam kosong. */
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Terjadi gangguan tak terduga pada tampilan.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[WarungIndie ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="cahaya flex min-h-screen items-center justify-center bg-malam px-4 py-12 text-teks">
        <div className="surface-card w-full max-w-md rounded-3xl p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cabe/20 text-cabe ring-1 ring-cabe/40">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-papan text-[28px] leading-tight text-krem">Lampu warung berkedip</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-teks">
            Ada gangguan ringan saat memuat halaman ini. Progres dan simpanan game kamu tetap aman.
          </p>
          {this.state.message && (
            <p className="mt-3 rounded-xl bg-kayu/80 px-3 py-2 font-mono text-[12px] break-words text-redup">
              {this.state.message}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-main inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-bold"
            >
              <RotateCcw className="h-4 w-4" />
              Muat ulang halaman
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.href = '/';
              }}
              className="btn-2 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold"
            >
              <Home className="h-4 w-4" />
              Ke Beranda
            </button>
          </div>
        </div>
      </div>
    );
  }
}
