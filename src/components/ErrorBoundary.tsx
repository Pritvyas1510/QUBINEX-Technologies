import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('UI render error:', error.message, info.componentStack);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.history.replaceState(null, '', '/');
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="py-24 px-6 bg-light-surface">
          <div className="max-w-lg mx-auto p-8 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant shadow-sm text-center flex flex-col items-center gap-4">
            <span className="material-symbols-outlined text-display-sm text-light-error" aria-hidden="true">
              error
            </span>
            <h1 className="font-headline text-headline-sm text-light-on-surface">
              Something went wrong loading this view
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Please refresh to reload the latest QUBINEX Technologies bundle.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-5 py-2.5 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </section>
      );
    }
    return this.props.children;
  }
}
