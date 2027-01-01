import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2] dark:bg-[#0E0C0A] text-[#1C1A17] dark:text-[#F5EFE4] p-6">
          <div className="max-w-md w-full bg-[#FFFFFF] dark:bg-[#1A1713] border border-[#DFD5C3] dark:border-[#332B20] p-8 text-center shadow-lg">
            <h1 className="font-serif text-[28px] font-medium">MONTU ALLURE</h1>
            <p className="mt-3 text-[13.5px] text-[#5A5247] dark:text-[#BCAE95] leading-relaxed">
              Something went wrong while refreshing the boutique. Please reload to continue browsing.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 bg-[#1C1A17] dark:bg-[#CFAF70] text-[#FAF7F2] dark:text-[#0E0C0A] px-6 py-2.5 text-[12.5px] font-semibold tracking-[0.06em] cursor-pointer"
            >
              Reload Boutique
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
