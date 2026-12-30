import { AlertTriangle, RefreshCw } from 'lucide-react';
import './StatusViews.css';

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="skeleton-grid" aria-label="Loading products">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="skeleton-card">
          <div className="skeleton-image skeleton-shimmer" />
          <div className="skeleton-body">
            <div className="skeleton-line skeleton-line--short skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--title skeleton-shimmer" />
            <div className="skeleton-line skeleton-line--price skeleton-shimmer" />
            <div className="skeleton-btn skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="status-box" role="alert">
      <div className="status-box__icon status-box__icon--error">
        <AlertTriangle size={28} />
      </div>
      <h2>{title}</h2>
      <p>{message || 'We could not load the data. Please try again.'}</p>
      {onRetry && (
        <div className="status-box__actions">
          <button type="button" className="btn btn-primary" onClick={onRetry}>
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="status-box">
      {Icon && (
        <div className="status-box__icon">
          <Icon size={28} />
        </div>
      )}
      <h2>{title}</h2>
      <p>{message}</p>
      {action && <div className="status-box__actions">{action}</div>}
    </div>
  );
}
