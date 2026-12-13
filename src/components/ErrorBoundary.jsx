import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Home, RefreshCw, RotateCcw } from 'lucide-react';

// App-wide error boundary. Before this, a render crash or a failed
// lazy-chunk load (common right after a deploy, when a returning
// visitor's cached index.html points at chunks that no longer exist)
// unmounted the whole React tree and left a blank page.
//
// The boundary wraps ONLY the routed content in App.jsx — the navbar
// and footer live outside it, so the app shell survives a page crash.
//
// Two failure shapes get different fallbacks:
//  - Chunk-load errors: retrying in place will fail again (the chunk
//    is gone), so the primary action is a full page reload, which
//    fetches the fresh index.html and its current chunk names.
//  - Everything else: "Try again" resets the boundary so the route
//    re-renders; "Go home" links to /.
//
// A `resetKey` prop (App passes the current pathname) auto-resets a
// tripped boundary when the user navigates to a different route.

const CHUNK_ERROR_PATTERNS = [
  /failed to fetch dynamically imported module/i,
  /importing a module script failed/i,
  /failed to load module script/i,
  /loading chunk \S+ failed/i,
  /chunkloaderror/i,
];

export const isChunkLoadError = (error) => {
  if (!error) return false;
  const text = `${error.name || ''} ${error.message || ''}`;
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(text));
};

export class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // No external error reporting is wired on the frontend (Sentry is
    // backend-only and env-gated off); the console is the record.
    console.error('[ErrorBoundary] Uncaught render error:', error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.reset();
    }
  }

  reset = () => {
    this.setState({ error: null });
  };

  reload = () => {
    window.location.reload();
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const chunkError = isChunkLoadError(error);

    return (
      <div style={{ padding: '4rem 0' }}>
        <div className="container">
          <div
            className="glass-card"
            style={{ textAlign: 'center', padding: '4rem 1.5rem', maxWidth: '640px', margin: '0 auto' }}
          >
            <AlertTriangle size={54} color="var(--text-muted)" style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <div className="badge badge-amber" style={{ marginBottom: '1rem' }}>
              <span>{chunkError ? 'UPDATE AVAILABLE' : 'SOMETHING WENT WRONG'}</span>
            </div>
            <h1 style={{ fontSize: '2.2rem', color: '#FFFFFF', marginBottom: '0.5rem' }}>
              {chunkError ? 'This page needs a reload' : 'Something went wrong'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2rem' }}>
              {chunkError
                ? 'The app was updated since this page was loaded, and a part of it could not be downloaded. Reloading will fetch the latest version.'
                : 'This page hit an unexpected error. You can try rendering it again, or head back home — the rest of the app is unaffected.'}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {chunkError ? (
                <button type="button" className="btn btn-primary" onClick={this.reload}>
                  <RefreshCw size={16} />
                  <span>Reload page</span>
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={this.reset}>
                  <RotateCcw size={16} />
                  <span>Try again</span>
                </button>
              )}
              <Link to="/" className="btn btn-secondary">
                <Home size={16} />
                <span>Go home</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
