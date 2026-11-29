import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Home } from 'lucide-react';

// Stripe Checkout return page (review fix H5). The backend builds the
// success_url as `${CLIENT_URL}/payment-success?paymentId=<id>`, so the
// payment id arrives as a query param; session_id is accepted as a
// fallback reference. The page makes no API calls — confirmation itself
// lands via the Stripe webhook, and the buyer sees the updated status
// in My Orders. It must render cleanly with no params at all (a buyer
// can land here from a bookmark or a stripped redirect).
export const PaymentSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get('paymentId') || searchParams.get('session_id');

  return (
    <div style={{ padding: '4rem 0' }}>
      <div className="container">
        <div className="glass-card" style={{ textAlign: 'center', padding: '4rem 1.5rem', maxWidth: '640px', margin: '0 auto' }}>
          <CheckCircle2 size={54} color="#34d399" style={{ margin: '0 auto 1rem' }} />
          <div className="badge badge-emerald" style={{ marginBottom: '1rem' }}>
            <span>PAYMENT SUCCESSFUL</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', color: '#FFFFFF', marginBottom: '0.5rem' }}>Payment successful</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1rem' }}>
            Thank you — your card payment has been submitted. We&apos;re confirming it
            now, and your order&apos;s payment status will update in My Orders as
            soon as the confirmation lands.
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
