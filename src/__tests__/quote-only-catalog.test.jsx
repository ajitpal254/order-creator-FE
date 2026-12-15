import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../test/server';
import { API_BASE, products } from '../test/fixtures';
import { OrderProvider } from '../context/OrderContext';
import { CatalogPage } from '../pages/catalog/CatalogPage';

vi.mock('../firebase', () => ({
  auth: null,
  googleProvider: null,
  signInWithPopup: vi.fn(),
  isFirebaseConfigured: false,
}));

const priced = { ...products[0], basePrice: 12.5 };
const unpriced = { ...products[1], _id: 'unpriced-1', name: 'GENSTAR-999 - Unpriced Spanner', sku: 'GENSTAR-999', basePrice: 0 };
const tree = [
  { name: 'Spanners', count: 2, subCategories: [{ name: 'Ring Spanners', count: 1 }, { name: 'Combination Spanners', count: 1 }] },
  { name: 'Sockets', count: 1, subCategories: [] },
];

const renderCatalog = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={['/catalog']}>
        <OrderProvider>
          <CatalogPage />
        </OrderProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );

describe('quote-only catalog', () => {
  it('shows price on request + Request a quote for unpriced products and prefills the RFQ form', async () => {
    server.use(
      http.get(`${API_BASE}/products`, () => HttpResponse.json({ success: true, data: [priced, unpriced] })),
      http.get(`${API_BASE}/products/categories`, () => HttpResponse.json({ success: true, data: tree }))
    );
    const user = userEvent.setup();
    renderCatalog();

    expect(await screen.findByText(unpriced.name)).toBeInTheDocument();
    expect(screen.getByText(/\$12\.50/)).toBeInTheDocument();
    expect(screen.getAllByText('Price on request')).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /Configure & Order/ })).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: /Request a quote/ }));
    expect(screen.getByLabelText('Item 1 product name')).toHaveValue(unpriced.name);
  });

  it('shows sub-category pills only for the selected category', async () => {
    server.use(http.get(`${API_BASE}/products/categories`, () => HttpResponse.json({ success: true, data: tree })));
    const user = userEvent.setup();
    renderCatalog();

    await screen.findByRole('button', { name: 'Spanners' });
    expect(screen.queryByRole('button', { name: 'Ring Spanners' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Spanners' }));
    expect(await screen.findByRole('button', { name: 'Ring Spanners' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sockets' }));
    expect(screen.queryByRole('button', { name: 'Ring Spanners' })).not.toBeInTheDocument();
  });
});
