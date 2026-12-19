import React, { ReactNode, ErrorInfo } from 'react';
import { Banner, Card, Button, Stack, TextStyle } from '@shopify/polaris';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  showDetails?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: undefined,
      errorInfo: undefined,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    this.setState({
      error,
      errorInfo,
    });

    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    if (window.Shopify?.config?.debug) {
      console.group('Error Boundary Details');
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Component Stack:', errorInfo.componentStack);
      console.groupEnd();
    }
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
    });
  };

  handleReload = (): void => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const { error, errorInfo } = this.state;
      const { showDetails = process.env.NODE_ENV === 'development' } = this.props;

      return (
        <div style={{ padding: '2rem' }}>
          <Card>
            <Banner
              title="Something went wrong"
              status="critical"
              onDismiss={this.handleReset}
            >
              <Stack vertical spacing="loose">
                <p>
                  An unexpected error occurred. Please try refreshing the page or contact support if the problem persists.
                </p>

                {showDetails && error && (
                  <div style={{ marginTop: '1rem' }}>
                    <TextStyle variation="strong">Error Message:</TextStyle>
                    <div
                      style={{
                        background: '#f4f4f4',
                        padding: '1rem',
                        borderRadius: '4px',
                        marginTop: '0.5rem',
                        fontFamily: 'monospace',
                        fontSize: '0.875rem',
                        overflowX: 'auto',
                      }}
                    >
                      <p>{error.message}</p>
                    </div>
                  </div>
                )}

                {showDetails && errorInfo && (
                  <div style={{ marginTop: '1rem' }}>
                    <TextStyle variation="strong">Component Stack:</TextStyle>
                    <div
                      style={{
                        background: '#f4f4f4',
                        padding: '1rem',
                        borderRadius: '4px',
                        marginTop: '0.5rem',
                        fontFamily: 'monospace',
                        fontSize: '0.75rem',
                        overflowX: 'auto',
                        maxHeight: '200px',
                        overflowY: 'auto',
                      }}
                    >
                      <pre>{errorInfo.componentStack}</pre>
                    </div>
                  </div>
                )}

                <div style={{ marginTop: '1rem' }}>
                  <Stack spacing="tight">
                    <Button onClick={this.handleReset}>Try Again</Button>
                    <Button onClick={this.handleReload}>Reload Page</Button>
                  </Stack>
                </div>
              </Stack>
            </Banner>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
