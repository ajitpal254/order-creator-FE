import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AdminStats } from '../components/admin/AdminStats';

describe('AdminStats', () => {
  it('shows pending approvals, overdue invoices and revenue per currency', () => {
    render(
      <AdminStats
        stats={{
          pendingApprovals: 3,
          overdueInvoices: { count: 2, total: 42.5 },
          revenueByCurrency: { USD: 100, EUR: 50.25 },
        }}
        orders={[]}
        products={[]}
      />
    );
    expect(screen.getByText('Pending Approvals').nextSibling).toHaveTextContent('3');
    expect(screen.getByText('$42.50 outstanding')).toBeInTheDocument();
    expect(screen.getByText('EUR 50.25')).toBeInTheDocument();
  });

  it('hides the new cards when the API does not send them', () => {
    render(<AdminStats stats={{}} orders={[]} products={[]} />);
    expect(screen.queryByText('Pending Approvals')).toBeNull();
    expect(screen.queryByText('Overdue Invoices')).toBeNull();
  });
});
