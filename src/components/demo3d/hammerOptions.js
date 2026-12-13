// Finish / handle options for the 3D demo viewer (FE demo, /demo-3d).
// Plain data only — no three.js imports — so the page chrome and tests
// can use these without pulling the WebGL bundle in.

export const HEAD_FINISHES = [
  {
    id: 'polished',
    label: 'Polished Steel',
    swatch: '#d7dde6',
    color: '#d7dde6',
    metalness: 1,
    roughness: 0.18,
  },
  {
    id: 'chrome',
    label: 'Chrome',
    swatch: '#eef4fa',
    color: '#eef4fa',
    metalness: 1,
    roughness: 0.05,
  },
  {
    id: 'black-oxide',
    label: 'Black Oxide',
    swatch: '#26292f',
    color: '#26292f',
    metalness: 0.85,
    roughness: 0.42,
  },
];

export const HANDLE_COLORS = [
  {
    id: 'hickory',
    label: 'Hickory',
    swatch: '#b5854d',
    color: '#b5854d',
    metalness: 0,
    roughness: 0.75,
  },
  {
    id: 'black',
    label: 'Tactical Black',
    swatch: '#1d2025',
    color: '#1d2025',
    metalness: 0.1,
    roughness: 0.5,
  },
  {
    id: 'brand-orange',
    label: 'Brand Orange',
    swatch: '#f59e0b',
    color: '#f59e0b',
    metalness: 0,
    roughness: 0.55,
  },
];
