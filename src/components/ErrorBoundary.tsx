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
      message: error?.message || 'حدث خطأ غير متوقع أثناء عرض الصفحة.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen flex items-center justify-center bg-[#FAFAF9] px-6 py-12"
        >
          <div className="max-w-md w-full bg-white border border-[#E7E5E4] p-8 text-center">
            <h1
              className="text-2xl font-bold text-[#1C1917] mb-3"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              حدث خلل مؤقت
            </h1>
            <p className="text-sm text-[#57534E] leading-relaxed mb-6">
              تعذر تحميل هذا الجزء حالياً. يرجى تحديث الصفحة والمحاولة مرة أخرى.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#1C1917] text-white text-sm font-medium hover:bg-[#3A3430] transition-colors cursor-pointer"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
