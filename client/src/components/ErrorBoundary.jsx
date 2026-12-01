import { Component } from 'react';
import { RefreshCw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[70vh] items-center justify-center px-5">
          <div className="glass-card max-w-md rounded-3xl p-8 text-center">
            <span className="text-4xl">🐾</span>
            <h1 className="mt-3 text-2xl font-extrabold text-[#392c59]">
              Something floated off course
            </h1>
            <p className="mt-2 text-sm text-[#74698c]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#a77bea] to-[#7554c8] px-6 py-2.5 text-sm font-bold text-white shadow-md"
            >
              <RefreshCw className="h-4 w-4" />
              Reload PetVerse
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
