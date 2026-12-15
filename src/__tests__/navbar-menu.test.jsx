import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { OrderProvider } from '../context/OrderContext';
import { Navbar } from '../components/Navbar';

const renderNavbar = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <OrderProvider>
          <Navbar />
        </OrderProvider>
      </AuthProvider>
    </MemoryRouter>
  );

describe('Navbar mobile menu', () => {
  it('toggle button reports expanded state and closes after choosing a link', async () => {
    const user = userEvent.setup();
    renderNavbar();
    const toggle = screen.getByRole('button', { name: 'Menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'site-menu');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById('site-menu')).toHaveClass('is-open');

    await user.click(screen.getByRole('link', { name: /catalog/i }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
