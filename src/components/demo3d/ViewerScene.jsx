import React, { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import { HammerModel } from './HammerModel';

// Interactive product viewer: drag to orbit, scroll to zoom. The model
// auto-rotates when idle; rotation pauses while the user is interacting
// and resumes a few seconds after they let go. prefers-reduced-motion
// disables auto-rotation entirely.
export const ViewerScene = ({ finish, handle, reducedMotion = false }) => {
  const [interacting, setInteracting] = useState(false);
  const resumeTimer = useRef(null);

  const handleStart = () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    setInteracting(true);
  };

  const handleEnd = () => {
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setInteracting(false), 2500);
  };

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [2.4, 1.2, 3.8], fov: 38 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 6, 4]} intensity={2.4} />
      <directionalLight position={[-6, 3, -3]} intensity={0.6} color="#38BDF8" />
      <pointLight position={[0, -2.5, 2.5]} intensity={18} color="#F59E0B" />
      <group position={[0, -0.15, 0]} rotation={[0.1, 0, -0.65]} scale={1.12}>
        <HammerModel finish={finish} handle={handle} />
      </group>
      <ContactShadows position={[0, -1.95, 0]} opacity={0.55} scale={9} blur={2.6} far={3} />
      <OrbitControls
        makeDefault
        enablePan={false}
        minDistance={2.6}
        maxDistance={7.5}
        autoRotate={!reducedMotion && !interacting}
        autoRotateSpeed={1.6}
        onStart={handleStart}
        onEnd={handleEnd}
      />
    </Canvas>
  );
};
