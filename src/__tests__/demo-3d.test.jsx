import React from 'react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Demo3DPage } from '../pages/Demo3DPage';

// WebGL cannot run under jsdom: stand in for the R3F renderer and the
// drei helpers so the page's DOM (copy, product card, controls) can be
// exercised. The 3D scene graph itself is covered by the production
// build + manual browser QA, not by this suite.
vi.mock('@react-three/fiber', async () => {
  const React = await import('react');
  return {
    Canvas: ({ children }) =>
      React.createElement('div', { 'data-testid': 'r3f-canvas' }, children),
    useFrame: () => {},
  };
});

vi.mock('@react-three/drei', async () => {
  const React = await import('react');
  return {
    OrbitControls: () => null,
    ContactShadows: () => null,
    Float: ({ children }) => React.createElement(React.Fragment, null, children),
    RoundedBox: ({ children }) =>
      React.createElement('div', { 'data-testid': 'rounded-box' }, children),
  };
});

// Make the page's WebGL feature-check pass so the (mocked) canvases
// mount: jsdom has no WebGLRenderingContext and its canvas 2d-only
// getContext returns null for webgl types.
let getContextSpy;
beforeAll(() => {
  window.WebGLRenderingContext = window.WebGLRenderingContext || class {};
  getContextSpy = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation((type) => (type && type.includes('webgl') ? {} : null));
});

afterAll(() => {
  getContextSpy?.mockRestore();
});

const renderPage = () =>
  render(
    <MemoryRouter>
      <Demo3DPage />
    </MemoryRouter>
  );

describe('Demo3DPage (/demo-3d)', () => {
  it('renders the hero headline, product name and Demo badge', () => {
    renderPage();

    expect(
      screen.getByRole('heading', { name: /Forged in Jalandhar/i })
    ).toBeInTheDocument();
    expect(screen.getByText('Interactive 3D Demo')).toBeInTheDocument();

    // Both scenes mount (hero + product viewer) behind the mock.
    expect(screen.getAllByTestId('r3f-canvas')).toHaveLength(2);

    expect(
      screen.getByText('GENSTAR Drop Forged Machinist Ball Pein Hammer')
    ).toBeInTheDocument();
    expect(screen.getByText('Demo')).toBeInTheDocument();
    expect(screen.getByText('$4.80')).toBeInTheDocument();
    expect(screen.getByText('MOQ 60 pcs')).toBeInTheDocument();
  });

  it('updates the selected finish when a swatch is clicked', async () => {
    const user = userEvent.setup();
    renderPage();

    const polished = screen.getByRole('button', { name: 'Head finish: Polished Steel' });
    const chrome = screen.getByRole('button', { name: 'Head finish: Chrome' });

    expect(polished).toHaveAttribute('aria-pressed', 'true');
    expect(chrome).toHaveAttribute('aria-pressed', 'false');

    await user.click(chrome);

    expect(chrome).toHaveAttribute('aria-pressed', 'true');
    expect(polished).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText(/Selected:/).textContent).toContain('Chrome');
  });

  it('updates the selected handle colour when a swatch is clicked', async () => {
    const user = userEvent.setup();
    renderPage();

    const orange = screen.getByRole('button', { name: 'Handle: Brand Orange' });
    expect(orange).toHaveAttribute('aria-pressed', 'false');

    await user.click(orange);

    expect(orange).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Selected:/).textContent).toContain('Brand Orange');
  });
});
