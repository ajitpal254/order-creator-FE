import React from 'react';
import { RoundedBox } from '@react-three/drei';

// Procedural ball-pein hammer built from primitives (demo placeholder —
// production would swap this for scanned/ modelled product assets).
// Handle runs along +Y with the head at the top:
//   handle  = tapered cylinder
//   head    = rounded box (eye block) + flat striking face (cylinder)
//             + ball pein (scaled sphere)
// Materials are driven entirely by the finish/handle option objects
// from hammerOptions.js so the viewer controls update it live.
export const HammerModel = ({ finish, handle, ...groupProps }) => {
  const steel = {
    color: finish.color,
    metalness: finish.metalness,
    roughness: finish.roughness,
  };

  return (
    <group {...groupProps}>
      {/* Handle — tapered cylinder, wider at the grip end */}
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.082, 2.6, 24]} />
        <meshStandardMaterial
          color={handle.color}
          metalness={handle.metalness}
          roughness={handle.roughness}
        />
      </mesh>

      {/* Steel pommel cap at the base of the handle */}
      <mesh position={[0, -1.32, 0]} castShadow>
        <cylinderGeometry args={[0.086, 0.09, 0.08, 24]} />
        <meshStandardMaterial {...steel} />
      </mesh>

      {/* Neck wedge between handle and head */}
      <mesh position={[0, 1.32, 0]} castShadow>
        <cylinderGeometry args={[0.078, 0.06, 0.3, 24]} />
        <meshStandardMaterial {...steel} />
      </mesh>

      {/* Head — eye block */}
      <RoundedBox
        args={[0.6, 0.36, 0.36]}
        radius={0.05}
        smoothness={4}
        position={[0, 1.5, 0]}
        castShadow
      >
        <meshStandardMaterial {...steel} />
      </RoundedBox>

      {/* Flat striking face */}
      <mesh position={[-0.4, 1.5, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 0.24, 32]} />
        <meshStandardMaterial {...steel} />
      </mesh>
      {/* Face bevel ring */}
      <mesh position={[-0.51, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.175, 0.018, 12, 40]} />
        <meshStandardMaterial {...steel} />
      </mesh>

      {/* Ball pein */}
      <mesh position={[0.42, 1.5, 0]} scale={[1.3, 1, 1]} castShadow>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshStandardMaterial {...steel} />
      </mesh>
    </group>
  );
};
