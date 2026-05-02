import React from 'react';
import { Button } from '../ui/button';
import { AlertOctagon } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // You can also log the error to an error reporting service here (e.g. Sentry)
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center animate-fade-in-up">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-6">
            <AlertOctagon className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-2">Oops! Something went wrong.</h2>
          <p className="text-gray-500 max-w-md mx-auto mb-8">
            We're sorry, but the application encountered an unexpected error. Our team has been notified.
          </p>
          <Button 
            onClick={() => window.location.reload()} 
            className="rounded-full px-8 shadow-sm"
          >
            Refresh Page
          </Button>
        </div>
      );
    }

    return this.props.children; 
  }
}
