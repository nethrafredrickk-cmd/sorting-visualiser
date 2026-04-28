import React, { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="glass-card rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 text-center">
            <h3 className="text-xl font-semibold text-white">Something went wrong</h3>
            <p className="mt-2 text-sm text-slate-300">This section failed to load. The rest of the app should still work.</p>
          </div>
        )
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

