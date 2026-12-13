import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { XCircle, ClipboardList, Home } from 'lucide-react';

// Stripe Checkout cancel page (review fix H5). The backend builds the
// cancel_url as `${CLIENT_URL}/payment-cancelled?paymentId=<id>`, so
// the payment id arrives as a query param; session_id is accepted as a
// fallback reference. No charge is made when a buyer lands here — the
// payment simply stays outstanding on the order, payable later from
// My Orders. Renders cleanly with no params at all.
export const PaymentCancelledPage = () => {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get('paymentId') || searchParams.get('session_id');

  return (
    <div style={{ padding: '4rem 0' }}>
      <div className="container">
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 1.5rem', maxWidth: '640px', margin: '0 auto' }}>
          <XCircle size={54} color="#f59e0b" style={{ margin: '0 auto 1rem' }} />
          <div className="badge badge-amber" style={{ marginBottom: '1rem' }}>
            <span>PAYMENT CANCELLED</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', color: '#FFFFFF', marginBottom: '0.5rem' }}>Payment cancelled</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1rem' }}>
            Your checkout was cancelled, so no charge was made. You can finish
            paying for your order whenever you&apos;re ready from My Orders.
          </p>
          {paymentId && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '2rem' }}>
              Payment reference: <span style={{ color: 'var(--text-secondary)' }}>{paymentId}</span>
            </p>
          )}
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/my-orders" className="btn btn-primary">
              <ClipboardList size={16} />
              <span>View My Orders</span>
            </Link>
            <Link to="/" className="btn btn-secondary">
              <Home size={16} />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
