import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ErrorBoundary } from '../components/ErrorBoundary';

// The app-wide boundary: a page crash or a stale lazy chunk after a
// deploy must show a recoverable fallback inside the shell instead of
// blanking the app. These tests trip the boundary with a throwing
// child and exercise each recovery path.
let shouldThrow = true;
let thrownError = new Error('boom');

const Bomb = () => {
  if (shouldThrow) throw thrownError;
  return <p>Recovered content</p>;
};

const renderBoundary = (resetKey = '/broken') =>
  render(
    <MemoryRouter>
      <ErrorBoundary resetKey={resetKey}>
        <Bomb />
      </ErrorBoundary>
    </MemoryRouter>
  );

describe('ErrorBoundary', () => {
  beforeEach(() => {
    shouldThrow = true;
    thrownError = new Error('boom');
    // The boundary logs via console.error in componentDidCatch, and
    // React logs the thrown error too — silence both for clean output.
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the fallback instead of a blank screen when a child throws', () => {
    renderBoundary();

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /go home/i })).toBeInTheDocument();
    expect(screen.queryByText('Recovered content')).not.toBeInTheDocument();
  });

  it('re-renders the child when "Try again" is clicked after the error clears', () => {
    renderBoundary();
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    expect(screen.getByText('Recovered content')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Something went wrong' })).not.toBeInTheDocument();
  });

  it('shows the reload-focused fallback for a chunk-load error', () => {
    thrownError = new Error(
      'Failed to fetch dynamically imported module: https://example.com/assets/Page-abc123.js'
    );
    renderBoundary();

    expect(screen.getByRole('heading', { name: 'This page needs a reload' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reload page/i })).toBeInTheDocument();
    // Retrying in place cannot fix a missing chunk, so no "Try again".
    expect(screen.queryByRole('button', { name: /try again/i })).not.toBeInTheDocument();
  });

  it('auto-resets when resetKey changes (navigation away from the crashed page)', () => {
    const { rerender } = renderBoundary('/broken');
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();

    shouldThrow = false;
    rerender(
      <MemoryRouter>
        <ErrorBoundary resetKey="/other-page">
          <Bomb />
        </ErrorBoundary>
      </MemoryRouter>
    );

    expect(screen.getByText('Recovered content')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Something went wrong' })).not.toBeInTheDocument();
  });
});
