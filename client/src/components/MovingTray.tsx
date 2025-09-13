import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useFilamentProcess } from '../lib/stores/useFilamentProcess';

export default function MovingTray() {
  const trayRef = useRef<THREE.Group>(null);
  const cylindersRef = useRef<THREE.Group>(null);
  const { trayPosition, currentStep, isRunning } = useFilamentProcess();

  // Create many small cylindrical items like bottles/vials in the reference image
  const cylinders = Array.from({ length: 48 }, (_, i) => {
    const row = Math.floor(i / 8); // 8 items per row
    const col = i % 8;
    return {
      id: i,
      position: [
        -2.8 + col * 0.8, // 8 columns with 0.8 spacing
        0.25,
        -1.4 + row * 0.47 // 6 rows with 0.47 spacing
      ] as [number, number, number],
      color: `hsl(${(i * 7) % 360}, 75%, ${50 + (i % 3) * 10}%)` // Varied colors like bottles
    };
  });

  useFrame(() => {
    if (trayRef.current) {
      // Station positions matching EnhancedFilamentMachine
      const stationPositions = [-20, -16, -12, -8, -4, 0, 4, 8, 12, 16];
      
      let targetX;
      if (currentStep >= 0 && currentStep < stationPositions.length) {
        // Stop at current station position
        targetX = stationPositions[currentStep];
      } else {
        // Before start or after completion
        targetX = currentStep === -1 ? -24 : 20; // Start position or end position
      }
      
      // Move tray to target position
      trayRef.current.position.x = THREE.MathUtils.lerp(
        trayRef.current.position.x,
        targetX,
        0.03 // Slower movement for more realistic timing
      );
      
      // Add processing animation when stopped at station
      if (isRunning && currentStep >= 0 && Math.abs(trayRef.current.position.x - targetX) < 0.1) {
        // Subtle vibration during processing
        trayRef.current.position.y = Math.sin(Date.now() * 0.02) * 0.03;
        trayRef.current.rotation.z = Math.sin(Date.now() * 0.015) * 0.005;
      } else if (isRunning) {
        // Smooth movement animation
        trayRef.current.position.y = Math.sin(Date.now() * 0.008) * 0.01;
        trayRef.current.rotation.z = 0;
      }
    }

    // Rotate cylinders slightly for visual appeal
    if (cylindersRef.current && isRunning) {
      cylindersRef.current.children.forEach((child, index) => {
        if (child instanceof THREE.Mesh) {
          child.rotation.y += 0.01 * (index + 1);
        }
      });
    }
  });

  return (
    <group ref={trayRef} position={[-24, 0, 0]}>
      {/* Tray Base - Larger to accommodate more items */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.1, 3.2]} />
        <meshStandardMaterial 
          color="#1C1C1C" 
          metalness={0.9} 
          roughness={0.1}
        />
      </mesh>

      {/* Tray Edges - Updated for larger tray */}
      <mesh position={[3.15, 0.15, 0]} castShadow>
        <boxGeometry args={[0.1, 0.2, 3.2]} />
        <meshStandardMaterial color="#0A0A0A" />
      </mesh>
      <mesh position={[-3.15, 0.15, 0]} castShadow>
        <boxGeometry args={[0.1, 0.2, 3.2]} />
        <meshStandardMaterial color="#0A0A0A" />
      </mesh>
      <mesh position={[0, 0.15, 1.55]} castShadow>
        <boxGeometry args={[6.4, 0.2, 0.1]} />
        <meshStandardMaterial color="#0A0A0A" />
      </mesh>
      <mesh position={[0, 0.15, -1.55]} castShadow>
        <boxGeometry args={[6.4, 0.2, 0.1]} />
        <meshStandardMaterial color="#0A0A0A" />
      </mesh>

      {/* Cylindrical Items */}
      <group ref={cylindersRef}>
        {cylinders.map((cylinder) => (
          <mesh
            key={cylinder.id}
            position={cylinder.position}
            castShadow
          >
            <cylinderGeometry args={[0.15, 0.12, 0.5, 12]} />
            <meshStandardMaterial 
              color={cylinder.color}
              metalness={0.2}
              roughness={0.6}
            />
          </mesh>
        ))}
      </group>

      {/* Tray Weight Label (3D Text) - Updated for 100kg */}
      <group position={[0, 0.4, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.5, 0.3, 0.1]} />
          <meshStandardMaterial color="#E74C3C" transparent opacity={0.9} />
        </mesh>
        {/* Weight display - 100kg indicator */}
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[1.3, 0.2, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>
    </group>
  );
}