import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useFilamentProcess } from '../lib/stores/useFilamentProcess';
import MovingTray from './MovingTray';

export default function EnhancedFilamentMachine() {
  const machineRef = useRef<THREE.Group>(null);
  const { steps, currentStep, isRunning } = useFilamentProcess();

  // Machine station positions based on the reference image
  const stationPositions = [
    { x: -8, z: 0 },   // Loading Station
    { x: -6, z: 0 },   // Pre-wash Chamber  
    { x: -4, z: 0 },   // Robot Pick
    { x: -2, z: 0 },   // Bundle Fixture
    { x: 0, z: 0 },    // Chemical Wash
    { x: 2, z: 0 },    // Primary Drying
    { x: 4, z: 0 },    // Moisture Check
    { x: 6, z: 0 },    // Conditioning Spray
    { x: 8, z: 0 },    // Secondary Drying
    { x: 10, z: 0 }    // Output Collection
  ];

  useFrame((state) => {
    // Add subtle machine vibration during operation
    if (machineRef.current && isRunning && currentStep >= 0) {
      machineRef.current.position.y = Math.sin(state.clock.elapsedTime * 10) * 0.002;
    }
  });

  const getStationColor = (index: number) => {
    if (currentStep === index && isRunning) {
      return steps[index].color;
    } else if (currentStep > index) {
      return '#27AE60'; // Completed - green
    } else {
      return '#7F8C8D'; // Inactive - gray
    }
  };

  const getStationGlow = (index: number) => {
    return currentStep === index && isRunning;
  };

  return (
    <group ref={machineRef}>
      {/* Conveyor Belt */}
      <mesh position={[1, -0.05, 0]} receiveShadow>
        <boxGeometry args={[20, 0.1, 1.5]} />
        <meshStandardMaterial 
          color="#2C3E50" 
          metalness={0.1} 
          roughness={0.9}
        />
      </mesh>

      {/* Conveyor Belt Rails */}
      <mesh position={[1, 0, 0.8]} castShadow>
        <boxGeometry args={[20, 0.05, 0.1]} />
        <meshStandardMaterial color="#34495E" />
      </mesh>
      <mesh position={[1, 0, -0.8]} castShadow>
        <boxGeometry args={[20, 0.05, 0.1]} />
        <meshStandardMaterial color="#34495E" />
      </mesh>

      {/* Process Stations */}
      {steps.map((step, index) => {
        const pos = stationPositions[index];
        const isActive = getStationGlow(index);
        const stationColor = getStationColor(index);
        
        return (
          <group key={step.id} position={[pos.x, 0, pos.z]}>
            {/* Station Base */}
            <mesh position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[1.5, 1, 1.5]} />
              <meshStandardMaterial 
                color={stationColor}
                metalness={0.3}
                roughness={0.7}
                emissive={isActive ? stationColor : '#000000'}
                emissiveIntensity={isActive ? 0.2 : 0}
              />
            </mesh>

            {/* Station Top Details */}
            <mesh position={[0, 1.1, 0]} castShadow>
              <boxGeometry args={[1.2, 0.2, 1.2]} />
              <meshStandardMaterial 
                color={isActive ? '#FFFFFF' : '#BDC3C7'}
                emissive={isActive ? '#FFFFFF' : '#000000'}
                emissiveIntensity={isActive ? 0.1 : 0}
              />
            </mesh>

            {/* Station Indicator Light */}
            <mesh position={[0, 1.3, 0]} castShadow>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshStandardMaterial 
                color={stationColor}
                emissive={stationColor}
                emissiveIntensity={isActive ? 0.5 : 0.1}
              />
            </mesh>

            {/* Station-specific Equipment */}
            {index === 0 && ( // Loading Station - Green box with worker area
              <mesh position={[0, 1.5, 0]} castShadow>
                <boxGeometry args={[0.8, 0.6, 0.8]} />
                <meshStandardMaterial color="#27AE60" />
              </mesh>
            )}
            
            {index === 1 && ( // Pre-wash Chamber - Cyan with spray nozzles
              <>
                <mesh position={[0, 1.5, 0]} castShadow>
                  <boxGeometry args={[1, 0.8, 1]} />
                  <meshStandardMaterial color="#3498DB" />
                </mesh>
                <mesh position={[0, 1.8, 0]} castShadow>
                  <cylinderGeometry args={[0.05, 0.05, 0.3, 8]} />
                  <meshStandardMaterial color="#2980B9" />
                </mesh>
              </>
            )}
            
            {index === 2 && ( // Robot Pick - Orange robotic arm
              <>
                <mesh position={[0, 1.5, 0]} castShadow>
                  <boxGeometry args={[0.6, 1.2, 0.6]} />
                  <meshStandardMaterial color="#F39C12" />
                </mesh>
                <mesh position={[0.3, 1.8, 0]} castShadow rotation={[0, 0, Math.PI / 4]}>
                  <boxGeometry args={[0.8, 0.1, 0.1]} />
                  <meshStandardMaterial color="#E67E22" />
                </mesh>
              </>
            )}

            {index === 3 && ( // Bundle Fixture - Purple clamping mechanism
              <>
                <mesh position={[0, 1.4, 0]} castShadow>
                  <boxGeometry args={[1.2, 0.4, 0.8]} />
                  <meshStandardMaterial color="#9B59B6" />
                </mesh>
                <mesh position={[-0.4, 1.6, 0]} castShadow>
                  <boxGeometry args={[0.1, 0.4, 0.6]} />
                  <meshStandardMaterial color="#8E44AD" />
                </mesh>
                <mesh position={[0.4, 1.6, 0]} castShadow>
                  <boxGeometry args={[0.1, 0.4, 0.6]} />
                  <meshStandardMaterial color="#8E44AD" />
                </mesh>
              </>
            )}

            {index === 4 && ( // Chemical Wash - Teal with large tank
              <>
                <mesh position={[0, 1.6, 0]} castShadow>
                  <cylinderGeometry args={[0.6, 0.6, 1.2, 16]} />
                  <meshStandardMaterial color="#1ABC9C" />
                </mesh>
                <mesh position={[0, 2.2, 0]} castShadow>
                  <sphereGeometry args={[0.2, 8, 8]} />
                  <meshStandardMaterial color="#16A085" />
                </mesh>
              </>
            )}

            {index === 5 && ( // Primary Drying - Red with air vents
              <>
                <mesh position={[0, 1.5, 0]} castShadow>
                  <boxGeometry args={[1.2, 0.8, 1.2]} />
                  <meshStandardMaterial color="#E74C3C" />
                </mesh>
                {[-0.3, 0, 0.3].map((x, i) => (
                  <mesh key={i} position={[x, 1.9, 0]} castShadow>
                    <cylinderGeometry args={[0.05, 0.05, 0.2, 8]} />
                    <meshStandardMaterial color="#C0392B" />
                  </mesh>
                ))}
              </>
            )}

            {index === 6 && ( // Moisture Check - Dark with sensor dome
              <>
                <mesh position={[0, 1.4, 0]} castShadow>
                  <boxGeometry args={[0.8, 0.6, 0.8]} />
                  <meshStandardMaterial color="#34495E" />
                </mesh>
                <mesh position={[0, 1.8, 0]} castShadow>
                  <sphereGeometry args={[0.3, 16, 16]} />
                  <meshStandardMaterial color="#2C3E50" transparent opacity={0.7} />
                </mesh>
              </>
            )}

            {index === 7 && ( // Conditioning Spray - Pink with mist nozzles
              <>
                <mesh position={[0, 1.5, 0]} castShadow>
                  <cylinderGeometry args={[0.4, 0.4, 1, 12]} />
                  <meshStandardMaterial color="#E91E63" />
                </mesh>
                {Array.from({length: 4}, (_, i) => (
                  <mesh key={i} position={[Math.cos(i * Math.PI / 2) * 0.5, 1.8, Math.sin(i * Math.PI / 2) * 0.5]} castShadow>
                    <cylinderGeometry args={[0.02, 0.02, 0.1, 6]} />
                    <meshStandardMaterial color="#C2185B" />
                  </mesh>
                ))}
              </>
            )}

            {index === 8 && ( // Secondary Drying - Orange with IR heaters
              <>
                <mesh position={[0, 1.6, 0]} castShadow>
                  <boxGeometry args={[1.4, 1, 1]} />
                  <meshStandardMaterial color="#FF9800" />
                </mesh>
                <mesh position={[0, 2.1, 0]} castShadow>
                  <boxGeometry args={[1.2, 0.1, 0.8]} />
                  <meshStandardMaterial 
                    color="#FF5722" 
                    emissive={isActive ? '#FF5722' : '#000000'}
                    emissiveIntensity={isActive ? 0.3 : 0}
                  />
                </mesh>
              </>
            )}

            {index === 9 && ( // Output Collection - Gray with collection bin
              <>
                <mesh position={[0, 1.2, 0]} castShadow>
                  <boxGeometry args={[1.2, 0.8, 1.2]} />
                  <meshStandardMaterial color="#607D8B" />
                </mesh>
                <mesh position={[0.6, 1.0, 0]} castShadow>
                  <boxGeometry args={[0.8, 0.6, 0.8]} />
                  <meshStandardMaterial color="#455A64" />
                </mesh>
              </>
            )}

            {/* Active station effects */}
            {isActive && (
              <>
                {/* Glowing base effect */}
                <mesh position={[0, 0.01, 0]}>
                  <cylinderGeometry args={[1.2, 1.2, 0.05, 32]} />
                  <meshStandardMaterial 
                    color={stationColor}
                    transparent
                    opacity={0.3}
                    emissive={stationColor}
                    emissiveIntensity={0.5}
                  />
                </mesh>
                
                {/* Particle effect indicators */}
                <pointLight 
                  color={stationColor} 
                  intensity={0.5} 
                  distance={3} 
                  position={[0, 2, 0]} 
                />
              </>
            )}
          </group>
        );
      })}

      {/* Moving Tray */}
      <MovingTray />

      {/* Process Flow Arrows */}
      {stationPositions.slice(0, -1).map((_, index) => (
        <group key={index} position={[stationPositions[index].x + 1, 0.8, 0]}>
          <mesh castShadow rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.1, 0.3, 8]} />
            <meshStandardMaterial 
              color={currentStep > index ? '#27AE60' : '#7F8C8D'}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}