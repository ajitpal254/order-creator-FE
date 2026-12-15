import React from 'react';
import { Stat } from '../ui/Stat';
import { StatGrid } from '../ui/StatGrid';

export const AdminStats = ({ stats, orders, products }) => {
  const revenue = Object.entries(stats?.revenueByCurrency || {});
  return (
    <StatGrid>
      <Stat label="Total Inbound Orders" value={stats?.totalOrders ?? orders.length} />
      <Stat
        label="Pending Review"
        tone="amber"
        value={stats?.pendingOrders ?? orders.filter((o) => ['Submitted', 'Under Review'].includes(o.status)).length}
      />
      <Stat label="Catalog Products" tone="blue" value={products.length} />
      <Stat
        label="Total Pipeline Value"
        tone="green"
        value={`$${(stats?.totalRevenue ?? orders.reduce((s, o) => s + (o.totalAmount || 0), 0)).toFixed(2)}`}
      />
      {stats?.pendingApprovals != null && (
        <Stat label="Pending Approvals" tone="amber" value={stats.pendingApprovals} />
      )}
      {stats?.overdueInvoices && (
        <Stat
          label="Overdue Invoices"
          tone="red"
          value={stats.overdueInvoices.count}
          hint={`$${stats.overdueInvoices.total.toFixed(2)} outstanding`}
        />
      )}
      {revenue.length > 0 && (
        <Stat
          label="Revenue by Currency"
          tone="green"
          value={revenue.map(([cur, total]) => (
            <div key={cur} style={{ fontSize: '1rem', fontWeight: 700 }}>{cur} {total.toFixed(2)}</div>
          ))}
        />
      )}
    </StatGrid>
  );
};
