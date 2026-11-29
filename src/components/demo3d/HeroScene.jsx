import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float } from '@react-three/drei';
import { MathUtils } from 'three';
import { HammerModel } from './HammerModel';
import { HEAD_FINISHES, HANDLE_COLORS } from './hammerOptions';

// Slow turntable + mouse-parallax rig. All animation is skipped when the
// user prefers reduced motion (the hammer then sits still, slightly
// angled, and only the parallax-free framing remains).
const HeroRig = ({ children, reducedMotion }) => {
  const ref = useRef(null);
  const spin = useRef(0);

  useFrame((state, delta) => {
    if (!ref.current) return;
    if (!reducedMotion) spin.current += delta * 0.35;
    const targetY = spin.current + state.pointer.x * 0.45;
    const targetX = -state.pointer.y * 0.22;
    ref.current.rotation.y = MathUtils.lerp(ref.current.rotation.y, targetY, 0.06);
    ref.current.rotation.x = MathUtils.lerp(ref.current.rotation.x, targetX, 0.06);
  });

  return <group ref={ref}>{children}</group>;
};

// Studio-style lighting from plain lights only — deliberately no
// Environment preset, so nothing is fetched from a CDN at runtime.
export const HeroScene = ({ reducedMotion = false }) => (
  <Canvas
    dpr={[1, 1.75]}
    camera={{ position: [0, 0.3, 5.4], fov: 40 }}
    gl={{ antialias: true, alpha: true }}
    style={{ background: 'transparent' }}
  >
    <ambientLight intensity={0.45} />
    <directionalLight position={[5, 6, 4]} intensity={2.2} />
    <directionalLight position={[-6, 2, -4]} intensity={0.5} color="#38BDF8" />
    <pointLight position={[0, -2.5, 2.5]} intensity={24} color="#F59E0B" />
    <HeroRig reducedMotion={reducedMotion}>
      <Float
        speed={reducedMotion ? 0 : 1.6}
        rotationIntensity={reducedMotion ? 0 : 0.35}
        floatIntensity={reducedMotion ? 0 : 0.8}
        floatingRange={[-0.06, 0.06]}
      >
        <HammerModel
          finish={HEAD_FINISHES[0]}
          handle={HANDLE_COLORS[0]}
          position={[0.75, -0.15, 0]}
          rotation={[0.1, 0, -0.5]}
        />
      </Float>
    </HeroRig>
    <ContactShadows position={[0, -2.05, 0]} opacity={0.55} scale={9} blur={2.6} far={3} />
  </Canvas>
);
