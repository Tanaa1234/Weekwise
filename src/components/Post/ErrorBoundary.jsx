import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('PostView Error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    position: 'fixed',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    background: 'var(--surface-light)',
                    padding: '2rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    zIndex: 1000
                }}>
                    <h2 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>
                        Something went wrong
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                        {this.state.error?.message || 'Unknown error'}
                    </p>
                    <button
                        onClick={() => {
                            this.setState({ hasError: false, error: null });
                            window.location.reload();
                        }}
                        className="btn-primary"
                        style={{ padding: '0.75rem 1.5rem', borderRadius: '8px' }}
                    >
                        Reload Page
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
