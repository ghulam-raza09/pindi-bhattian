import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'غیر متوقع خرابی پیش آگئی ہے۔',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div dir="rtl" className="min-h-screen bg-[#FBF9F5] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-stone-200 rounded-xl p-8 text-center">
            <h1 className="text-2xl font-bold text-stone-900 mb-3">
              صفحہ لوڈ کرنے میں مسئلہ پیش آیا
            </h1>
            <p className="text-sm text-stone-600 mb-6 leading-relaxed">
              براہِ کرم صفحہ دوبارہ ریفریش کریں۔ اگر مسئلہ برقرار رہے تو براؤزر کیش صاف کر کے دوبارہ کوشش کریں۔
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#14532D] text-white text-sm font-medium rounded-lg hover:bg-[#166534] transition-colors"
            >
              صفحہ دوبارہ لوڈ کریں
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
