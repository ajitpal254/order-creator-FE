import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PaymentSuccessPage } from '../pages/payments/PaymentSuccessPage';
import { PaymentCancelledPage } from '../pages/payments/PaymentCancelledPage';

// Review fix H5: the backend's Stripe success_url / cancel_url point
// at /payment-success and /payment-cancelled with ?paymentId=<id>
// appended. Before this fix neither route existed, so buyers landed
// on the 404 page after paying. These tests render the pages the way
// the router serves them, with and without the param.
const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/payment-success" element={<PaymentSuccessPage />} />
        <Route path="/payment-cancelled" element={<PaymentCancelledPage />} />
      </Routes>
    </MemoryRouter>
  );

describe('PaymentSuccessPage (Stripe return)', () => {
  it('shows the success state and the payment reference from the URL', () => {
    renderAt('/payment-success?paymentId=pay-123');

    expect(
      screen.getByRole('heading', { name: 'Payment successful' })
    ).toBeInTheDocument();
    expect(screen.getByText('pay-123')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /view my orders/i })
    ).toHaveAttribute('href', '/my-orders');
  });

  it('renders cleanly when no params are present', () => {
    renderAt('/payment-success');

    expect(
      screen.getByRole('heading', { name: 'Payment successful' })
    ).toBeInTheDocument();
    expect(screen.queryByText(/payment reference/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /view my orders/i })
    ).toHaveAttribute('href', '/my-orders');
  });
});

describe('PaymentCancelledPage (Stripe return)', () => {
  it('shows the cancelled state and the payment reference from the URL', () => {
    renderAt('/payment-cancelled?paymentId=pay-456');

    expect(
      screen.getByRole('heading', { name: 'Payment cancelled' })
    ).toBeInTheDocument();
    expect(screen.getByText(/no charge was made/i)).toBeInTheDocument();
    expect(screen.getByText('pay-456')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /view my orders/i })
    ).toHaveAttribute('href', '/my-orders');
  });

  it('renders cleanly when no params are present', () => {
    renderAt('/payment-cancelled');

    expect(
      screen.getByRole('heading', { name: 'Payment cancelled' })
    ).toBeInTheDocument();
    expect(screen.queryByText(/payment reference/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /view my orders/i })
    ).toHaveAttribute('href', '/my-orders');
  });
});
