import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Terjadi kendala saat memuat data aplikasi.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-6 text-[#142621]">
          <div className="max-w-lg w-full rounded-2xl border border-[#E5DDD0] bg-white p-8 shadow-md">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B45309]">
              Pemulihan Sistem
            </p>
            <h1 className="mt-2 font-serif text-2xl font-semibold">
              Terjadi Gangguan Aplikasi
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#3E524B]">
              Aplikasi mengalami kesalahan tak terduga saat memuat data. Silakan muat ulang halaman untuk mencoba kembali.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0D5D57] cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
