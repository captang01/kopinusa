import React from 'react';

type ErrorBoundaryState = { hasError: boolean; message: string };

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Terjadi kesalahan saat menampilkan halaman.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('KopiNusa render error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-6">
          <section className="w-full max-w-xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600">Aplikasi mengalami error</p>
            <h1 className="mt-2 text-xl font-semibold text-[#1F1916]">Halaman tidak dapat ditampilkan</h1>
            <p className="mt-3 break-words rounded-lg bg-red-50 p-3 font-mono text-xs text-red-800">{this.state.message}</p>
            <p className="mt-4 text-sm text-[#6B5E55]">Coba muat ulang halaman. Jika masih terjadi, buka Developer Tools (F12), lalu periksa tab Console.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-[#1F1916] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#332924]"
            >
              Muat Ulang Aplikasi
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
