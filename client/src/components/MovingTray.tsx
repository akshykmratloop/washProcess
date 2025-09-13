import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useFilamentProcess } from '../lib/stores/useFilamentProcess';

export default function MovingTray() {
  const trayRef = useRef<THREE.Group>(null);
  const cylindersRef = useRef<THREE.Group>(null);
  const { trayPosition, currentStep, isRunning } = useFilamentProcess();

  // Create cylindrical items on the tray
  const cylinders = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    position: [
      -1.5 + (i % 3) * 1.5, // 3 columns
      0.2,
      -0.75 + Math.floor(i / 3) * 1.5 // 2 rows
    ] as [number, number, number],
    color: `hsl(${i * 60}, 70%, 60%)` // Different colors for each cylinder
  }));

  useFrame(() => {
    if (trayRef.current) {
      // Move tray along the X-axis based on process position
      const targetX = (trayPosition / 100) * 20 - 10; // Scale to scene coordinates
      trayRef.current.position.x = THREE.MathUtils.lerp(
        trayRef.current.position.x,
        targetX,
        0.05
      );
      
      // Add subtle bobbing animation when moving
      if (isRunning && currentStep >= 0) {
        trayRef.current.position.y = Math.sin(Date.now() * 0.005) * 0.02;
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
    <group ref={trayRef} position={[-10, 0, 0]}>
      {/* Tray Base */}
      <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[3, 0.1, 2]} />
        <meshStandardMaterial 
          color="#34495E" 
          metalness={0.8} 
          roughness={0.2}
        />
      </mesh>

      {/* Tray Edges */}
      <mesh position={[1.45, 0.15, 0]} castShadow>
        <boxGeometry args={[0.1, 0.2, 2]} />
        <meshStandardMaterial color="#2C3E50" />
      </mesh>
      <mesh position={[-1.45, 0.15, 0]} castShadow>
        <boxGeometry args={[0.1, 0.2, 2]} />
        <meshStandardMaterial color="#2C3E50" />
      </mesh>
      <mesh position={[0, 0.15, 0.95]} castShadow>
        <boxGeometry args={[3, 0.2, 0.1]} />
        <meshStandardMaterial color="#2C3E50" />
      </mesh>
      <mesh position={[0, 0.15, -0.95]} castShadow>
        <boxGeometry args={[3, 0.2, 0.1]} />
        <meshStandardMaterial color="#2C3E50" />
      </mesh>

      {/* Cylindrical Items */}
      <group ref={cylindersRef}>
        {cylinders.map((cylinder) => (
          <mesh
            key={cylinder.id}
            position={cylinder.position}
            castShadow
          >
            <cylinderGeometry args={[0.3, 0.3, 0.8, 16]} />
            <meshStandardMaterial 
              color={cylinder.color}
              metalness={0.3}
              roughness={0.7}
            />
          </mesh>
        ))}
      </group>

      {/* Tray Weight Label (3D Text) */}
      <group position={[0, 0.3, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1, 0.3, 0.1]} />
          <meshStandardMaterial color="#1ABC9C" transparent opacity={0.8} />
        </mesh>
        {/* Weight display - simplified as colored indicator */}
        <mesh position={[0, 0, 0.05]}>
          <boxGeometry args={[0.8, 0.2, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>
    </group>
  );
}