import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { API_BASE } from '../test/fixtures';
import { InvoicesPage } from '../pages/invoices/InvoicesPage';

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { businessName: '16931359 CANADA INC.', email: 'me@example.com', address: 'Ottawa, ON', phoneNumber: '+1 587' } }),
}));

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter>
        <InvoicesPage />
      </MemoryRouter>
    </QueryClientProvider>
  );

describe('InvoicesPage (standard invoice generator)', () => {
  it('previews totals, posts a standard_invoice payload and offers the PDF', async () => {
    let body;
    server.use(
      http.get(`${API_BASE}/invoices`, () => HttpResponse.json({ success: true, data: [] })),
      http.post(`${API_BASE}/invoices`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ success: true, invoice: { _id: 'i1', invoiceNumber: 'INV-0009' } }, { status: 201 });
      })
    );
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByLabelText('Company name')).toHaveValue('16931359 CANADA INC.');
    await user.type(screen.getByLabelText('Client / company name'), 'Mesons Technologies INC.');
    await user.type(screen.getByLabelText('Item 1 description'), 'BMO Project (October)');
    await user.type(screen.getByLabelText('Item 1 quantity'), '136');
    await user.type(screen.getByLabelText('Item 1 price'), '38');
    await user.clear(screen.getByLabelText('Tax rate (%)'));
    await user.type(screen.getByLabelText('Tax rate (%)'), '13');

    expect(screen.getAllByText('$5,168.00').length).toBeGreaterThan(0);
    expect(screen.getByText('$671.84')).toBeInTheDocument();
    expect(screen.getByText('$5,839.84')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Create invoice/ }));
    expect(await screen.findByText(/Invoice INV-0009 created/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download PDF/ })).toBeInTheDocument();
    expect(body).toMatchObject({
      docType: 'standard_invoice',
      taxRate: 13,
      customerDetails: { businessName: 'Mesons Technologies INC.' },
      items: [{ description: 'BMO Project (October)', quantity: 136, unit: 'Hrs', unitPrice: 38 }],
    });
    expect(body.invoiceNumber).toBeUndefined(); // blank -> server auto-numbers
  });

  it('requires at least one line item', async () => {
    server.use(http.get(`${API_BASE}/invoices`, () => HttpResponse.json({ success: true, data: [] })));
    const user = userEvent.setup();
    renderPage();
    await user.type(screen.getByLabelText('Client / company name'), 'Acme');
    await user.click(screen.getByRole('button', { name: /Create invoice/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/at least one line item/);
  });

  it('loads a past invoice into the form as a template', async () => {
    const past = {
      _id: 'p1', invoiceNumber: 'INV-0008', currency: 'CAD', taxRate: 13, notes: 'Net 30', termsAndConditions: 'Pay by EFT',
      senderDetails: { companyName: 'Old Co', gstin: 'TAX1' },
      customerDetails: { businessName: 'Past Client' },
      items: [{ description: 'Consulting', quantity: 10, unit: 'Hrs', unitPrice: 100 }],
    };
    server.use(http.get(`${API_BASE}/invoices`, () => HttpResponse.json({ success: true, data: [past] })));
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole('button', { name: 'Use INV-0008 as template' }));
    expect(screen.getByLabelText('Company name')).toHaveValue('Old Co');
    expect(screen.getByLabelText('Client / company name')).toHaveValue('Past Client');
    expect(screen.getByLabelText('Item 1 description')).toHaveValue('Consulting');
    expect(screen.getByLabelText('Currency')).toHaveValue('CAD');
    expect(screen.getByLabelText('Tax rate (%)')).toHaveValue(13);
    expect(screen.getByLabelText('Payment instructions')).toHaveValue('Pay by EFT');
    expect(screen.getByLabelText(/Invoice #/)).toHaveValue('');
  });
});
