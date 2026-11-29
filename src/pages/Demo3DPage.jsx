import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Layers, ShoppingCart, Sparkles, Wrench } from 'lucide-react';
import { HeroScene } from '../components/demo3d/HeroScene';
import { ViewerScene } from '../components/demo3d/ViewerScene';
import { HEAD_FINISHES, HANDLE_COLORS } from '../components/demo3d/hammerOptions';

// Demo product copy — static on purpose. This page is a technology
// demo, not a live listing; the real catalog data lives in /catalog.
const DEMO_PRODUCT = {
  name: 'GENSTAR Drop Forged Machinist Ball Pein Hammer',
  sku: 'HAO-HMR-117',
  category: 'Hammers & Striking Tools',
  price: '$4.80',
  moq: 'MOQ 60 pcs',
};

// WebGL feature check — if the browser/device can't create a context we
// render a styled placeholder instead of a broken canvas.
const isWebGLAvailable = () => {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
};

const usePrefersReducedMotion = () =>
  useMemo(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

const WebGLFallback = ({ height }) => (
  <div
    className="glass-card"
    style={{
      height,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.75rem',
      textAlign: 'center',
      padding: '2rem',
    }}
  >
    <Box size={36} color="var(--accent-amber)" />
    <p style={{ color: 'var(--text-secondary)', maxWidth: '380px', lineHeight: 1.6 }}>
      3D preview unavailable — this browser or device could not initialise
      WebGL. You can still browse the full range in the catalog.
    </p>
    <Link to="/catalog" className="btn btn-secondary btn-sm">
      <Layers size={16} />
      <span>Explore Catalog</span>
    </Link>
  </div>
);

const SwatchGroup = ({ label, options, value, onChange }) => (
  <div>
    <p
      style={{
        fontSize: '0.8rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
        marginBottom: '0.6rem',
      }}
    >
      {label}
    </p>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      {options.map((opt) => {
        const selected = opt.id === value.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={selected}
            aria-label={`${label}: ${opt.label}`}
            onClick={() => onChange(opt)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.55rem',
              padding: '0.45rem 0.85rem 0.45rem 0.5rem',
              borderRadius: 'var(--radius-full)',
              border: `1px solid ${selected ? 'var(--accent-amber)' : 'var(--border-medium)'}`,
              backgroundColor: selected ? 'rgba(245, 158, 11, 0.12)' : 'rgba(15, 23, 42, 0.6)',
              color: 'var(--text-primary)',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'border-color var(--transition-fast), background-color var(--transition-fast)',
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                backgroundColor: opt.swatch,
                border: '1px solid rgba(255, 255, 255, 0.35)',
                flexShrink: 0,
              }}
            />
            {opt.label}
          </button>
        );
      })}
    </div>
  </div>
);

export const Demo3DPage = () => {
  const [finish, setFinish] = useState(HEAD_FINISHES[0]);
  const [handle, setHandle] = useState(HANDLE_COLORS[0]);
  const webglAvailable = useMemo(isWebGLAvailable, []);
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div>
      {/* ── 3D Hero ─────────────────────────────────────────── */}
      <section
        style={{
          position: 'relative',
          borderBottom: '1px solid var(--border-subtle)',
          overflow: 'hidden',
          minHeight: '540px',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {webglAvailable ? (
          <div style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
            <HeroScene reducedMotion={reducedMotion} />
          </div>
        ) : (
          <div style={{ position: 'absolute', inset: 0, padding: '2rem' }}>
            <WebGLFallback height="100%" />
          </div>
        )}

        {/* Headline copy overlaid in HTML above the canvas */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(9, 13, 22, 0.88) 0%, rgba(9, 13, 22, 0.55) 48%, rgba(9, 13, 22, 0) 78%)',
            pointerEvents: 'none',
          }}
        />
        <div className="container" style={{ position: 'relative', zIndex: 10, width: '100%' }}>
          <div style={{ maxWidth: '560px' }}>
            <div
              className="badge badge-amber animate-glow"
              style={{ marginBottom: '1.25rem', padding: '0.35rem 0.85rem' }}
            >
              <Sparkles size={14} />
              <span>Interactive 3D Demo</span>
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.2rem, 4.5vw, 3.4rem)',
                lineHeight: 1.15,
                fontWeight: 900,
                color: '#FFFFFF',
                marginBottom: '1.25rem',
                letterSpacing: '-0.03em',
              }}
            >
              Forged in Jalandhar.{' '}
              <span
                style={{
                  background: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 50%, #EF4444 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Now in 3D.
              </span>
            </h1>

            <p
              style={{
                fontSize: 'clamp(1rem, 2vw, 1.15rem)',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                marginBottom: '2.25rem',
              }}
            >
              A first look at the future of the H.A. Overseas catalog — spin our
              best-selling ball pein hammer, swap its factory finishes, and feel
              the product before the container ships.
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/order-creator" className="btn btn-primary btn-lg">
                <ShoppingCart size={20} />
                <span>Launch Order Creator</span>
              </Link>
              <Link to="/catalog" className="btn btn-secondary btn-lg">
                <Layers size={20} />
                <span>Explore Catalog</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Interactive Product Viewer ──────────────────────── */}
      <section style={{ padding: '4rem 0', backgroundColor: '#090D16' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Interactive Product Viewer</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              Drag to rotate, scroll to zoom — then make it yours with the factory finish controls.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.5rem',
              alignItems: 'stretch',
            }}
          >
            {/* Canvas card */}
            <div className="glass-card" style={{ padding: 0, overflow: 'hidden', minHeight: '440px' }}>
              {webglAvailable ? (
                <div style={{ height: '100%', minHeight: '440px' }}>
                  <ViewerScene finish={finish} handle={handle} reducedMotion={reducedMotion} />
                </div>
              ) : (
                <WebGLFallback height={440} />
              )}
            </div>

            {/* Product / controls card */}
            <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem' }}>
                  <span className="badge badge-amber">Demo</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', letterSpacing: '0.05em' }}>
                    SKU {DEMO_PRODUCT.sku} · {DEMO_PRODUCT.category}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.4rem', lineHeight: 1.3 }}>{DEMO_PRODUCT.name}</h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: '#FFFFFF' }}>
                  {DEMO_PRODUCT.price}
                </span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  FOB Jalandhar / pc
                </span>
                <span className="badge badge-amber">{DEMO_PRODUCT.moq}</span>
              </div>

              <SwatchGroup label="Head finish" options={HEAD_FINISHES} value={finish} onChange={setFinish} />
              <SwatchGroup label="Handle" options={HANDLE_COLORS} value={handle} onChange={setHandle} />

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Selected: <strong style={{ color: 'var(--text-primary)' }}>{finish.label}</strong> head ·{' '}
                <strong style={{ color: 'var(--text-primary)' }}>{handle.label}</strong> handle
              </p>

              <div
                style={{
                  marginTop: 'auto',
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '1rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem',
                }}
              >
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', lineHeight: 1.6 }}>
                  Demo preview — the model is a procedural placeholder built from
                  basic shapes. Live listings use real product photography and
                  verified specifications.
                </p>
                <Link to="/order-creator" className="btn btn-primary" style={{ width: '100%' }}>
                  <Wrench size={18} />
                  <span>Configure this tool</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
