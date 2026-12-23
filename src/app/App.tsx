import { useEffect, useState, Component, type ReactNode } from 'react';
import { Toaster } from 'sonner';
import { AppRouter } from './router';
import { ensureDatabaseSeeded } from '@/database/seed';
import { BrandLogo, CraftedByLegendaryOne } from '@/components/common/BrandLogo';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F1] p-6 text-center text-[#30251D]">
          <BrandLogo size={48} className="mb-4" />
          <h1 className="font-heading text-xl font-bold text-temple-maroon">Something went wrong</h1>
          <p className="mt-2 max-w-md text-xs text-muted-foreground">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-md bg-temple-maroon px-4 py-2 text-xs font-medium text-temple-ivory"
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    ensureDatabaseSeeded()
      .catch((err) => console.error('Seed error:', err))
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#FAF7EF] text-[#30251D]">
        <BrandLogo size={56} />
        <div className="text-center">
          <h1 className="font-heading text-lg font-bold text-temple-maroon">LEO Temple ERP</h1>
          <p className="mt-1 text-xs text-[#74675D]">Initializing local IndexedDB temple records…</p>
        </div>
        <div className="h-1.5 w-48 overflow-hidden rounded-full bg-[#E7DFD2]">
          <div className="h-full w-2/3 animate-pulse rounded-full bg-temple-maroon" />
        </div>
        <CraftedByLegendaryOne />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <AppRouter />
      <Toaster position="top-right" richColors closeButton />
    </ErrorBoundary>
  );
}
