import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { useFilamentProcess } from '../lib/stores/useFilamentProcess';
import MovingTray from './MovingTray';

// Station animation component for proper frame-based animation
function StationAnimations({ index, isActive, stationColor, currentStep, elapsedTime, stepDuration }: { 
  index: number; 
  isActive: boolean; 
  stationColor: string;
  currentStep: number;
  elapsedTime: number;
  stepDuration: number;
}) {
  const loadingCraneRef = useRef<THREE.Group>(null);
  const robotArmRef = useRef<THREE.Mesh>(null);
  const scannerLaserRef = useRef<THREE.Mesh>(null);
  const collectionConveyorRef = useRef<THREE.Mesh>(null);
  const particleGroupRef = useRef<THREE.Group>(null);
  const progressIndicatorRef = useRef<THREE.Mesh>(null);
  
  // Pre-computed particle positions for deterministic animation
  const particlePositions = useMemo(() => {
    return Array.from({ length: 16 }, () => ({
      offset: [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1],
      speed: Math.random() * 0.5 + 0.2
    }));
  }, []);
  
  useFrame((state) => {
    if (!isActive) return;
    
    const time = state.clock.elapsedTime;
    
    // Loading crane rotation (index 0)
    if (index === 0 && loadingCraneRef.current) {
      loadingCraneRef.current.rotation.y = time * 0.5;
    }
    
    // Robot arm movement (index 2)
    if (index === 2 && robotArmRef.current) {
      robotArmRef.current.rotation.z = Math.sin(time * 2) * 0.3 + Math.PI / 4;
    }
    
    // Scanner laser rotation (index 6)
    if (index === 6 && scannerLaserRef.current) {
      scannerLaserRef.current.rotation.y = time * 3;
    }
    
    // Collection conveyor rotation (index 9)
    if (index === 9 && collectionConveyorRef.current) {
      collectionConveyorRef.current.rotation.y = time * 1.5;
    }
    
    // Animate particles for various stations
    if (particleGroupRef.current) {
      particleGroupRef.current.children.forEach((particle, i) => {
        const pos = particlePositions[i % particlePositions.length];
        if (particle instanceof THREE.Mesh) {
          particle.position.x = pos.offset[0] + Math.sin(time * pos.speed + i) * 0.3;
          particle.position.y = pos.offset[1] + Math.cos(time * pos.speed + i) * 0.2;
          particle.position.z = pos.offset[2] + Math.sin(time * pos.speed * 1.3 + i) * 0.2;
        }
      });
    }
    
    // Animate real progress indicator
    if (progressIndicatorRef.current && isActive && index === currentStep) {
      // Calculate real progress (0 to 1) based on elapsed time vs step duration
      const progress = Math.min(elapsedTime / stepDuration, 1);
      // Rotate progress indicator based on real progress (0 to 2π)
      progressIndicatorRef.current.rotation.z = progress * Math.PI * 2;
      // Add subtle pulsing effect
      progressIndicatorRef.current.scale.setScalar(1 + Math.sin(time * 4) * 0.05);
    }
  });
  
  return (
    <>
      {/* Real progress indicator - shows actual step completion */}
      {isActive && index === currentStep && (
        <mesh ref={progressIndicatorRef} position={[0, 1.5, 0]} rotation={[Math.PI/2, 0, 0]}>
          <ringGeometry args={[0.28, 0.32, 32, 1, 0, Math.PI / 2]} />
          <meshStandardMaterial 
            color="#FFFFFF"
            emissive="#FFFFFF"
            emissiveIntensity={0.8}
          />
        </mesh>
      )}
      
      {index === 0 && isActive && ( // Loading Station crane
        <group ref={loadingCraneRef} position={[0, 2.5, 0]}>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.1, 0.8, 0.1]} />
            <meshStandardMaterial color="#196F3D" />
          </mesh>
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[1.2, 0.05, 0.05]} />
            <meshStandardMaterial color="#229954" />
          </mesh>
        </group>
      )}
      
      {index === 1 && isActive && ( // Pre-wash water particles
        <group ref={particleGroupRef} position={[0, 1.8, 0]}>
          {particlePositions.slice(0, 8).map((_, i) => (
            <mesh key={i}>
              <sphereGeometry args={[0.02, 6, 6]} />
              <meshStandardMaterial 
                color="#85C1E9" 
                transparent 
                opacity={0.7}
                emissive="#85C1E9"
                emissiveIntensity={0.3}
              />
            </mesh>
          ))}
        </group>
      )}
      
      {index === 2 && isActive && ( // Robot arm
        <mesh ref={robotArmRef} position={[0.5, 2.2, 0]} castShadow>
          <boxGeometry args={[1.2, 0.15, 0.15]} />
          <meshStandardMaterial color="#E67E22" />
        </mesh>
      )}
      
      {index === 4 && isActive && ( // Chemical wash bubbles
        <group ref={particleGroupRef} position={[0, 1.6, 0]}>
          {particlePositions.slice(0, 12).map((_, i) => (
            <mesh key={i}>
              <sphereGeometry args={[0.03 + (i % 3) * 0.01, 6, 6]} />
              <meshStandardMaterial 
                color="#A3E4D7" 
                transparent 
                opacity={0.6}
                emissive="#A3E4D7"
                emissiveIntensity={0.4}
              />
            </mesh>
          ))}
        </group>
      )}
      
      {index === 5 && isActive && ( // Primary drying air flow
        <group ref={particleGroupRef} position={[0, 2.0, 0]}>
          {particlePositions.slice(0, 12).map((_, i) => (
            <mesh key={i}>
              <sphereGeometry args={[0.02, 4, 4]} />
              <meshStandardMaterial 
                color="#F7DC6F" 
                transparent 
                opacity={0.6}
                emissive="#F7DC6F"
                emissiveIntensity={0.4}
              />
            </mesh>
          ))}
        </group>
      )}
      
      {index === 6 && isActive && ( // Scanner laser
        <mesh ref={scannerLaserRef} position={[0, 2.2, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.8, 8]} />
          <meshStandardMaterial color="#00BCD4" emissive="#00BCD4" emissiveIntensity={0.9} />
        </mesh>
      )}
      
      {index === 7 && isActive && ( // Conditioning spray mist
        <group ref={particleGroupRef} position={[0, 1.8, 0]}>
          {particlePositions.map((_, i) => (
            <mesh key={i}>
              <sphereGeometry args={[0.015, 4, 4]} />
              <meshStandardMaterial 
                color="#F8BBD9" 
                transparent 
                opacity={0.5}
                emissive="#F8BBD9"
                emissiveIntensity={0.3}
              />
            </mesh>
          ))}
        </group>
      )}
      
      {index === 8 && isActive && ( // Secondary drying heat waves
        <group ref={particleGroupRef} position={[0, 2.5, 0]}>
          {particlePositions.slice(0, 8).map((_, i) => (
            <mesh key={i}>
              <sphereGeometry args={[0.025, 6, 6]} />
              <meshStandardMaterial 
                color="#FFAB91" 
                transparent 
                opacity={0.7}
                emissive="#FFAB91"
                emissiveIntensity={0.8}
              />
            </mesh>
          ))}
        </group>
      )}
      
      {index === 9 && isActive && ( // Collection conveyor
        <mesh ref={collectionConveyorRef} position={[0, 1.1, 0]} castShadow>
          <cylinderGeometry args={[0.8, 0.8, 0.1, 32]} />
          <meshStandardMaterial color="#37474F" />
        </mesh>
      )}
    </>
  );
}

export default function EnhancedFilamentMachine() {
  const machineRef = useRef<THREE.Group>(null);
  const { steps, currentStep, isRunning, elapsedTime } = useFilamentProcess();

  // Machine station positions with increased spacing for better visibility
  const stationPositions = [
    { x: -20, z: 0 },  // Loading Station
    { x: -16, z: 0 },  // Pre-wash Chamber  
    { x: -12, z: 0 },  // Robot Pick
    { x: -8, z: 0 },   // Bundle Fixture
    { x: -4, z: 0 },   // Chemical Wash
    { x: 0, z: 0 },    // Primary Drying
    { x: 4, z: 0 },    // Moisture Check
    { x: 8, z: 0 },    // Conditioning Spray
    { x: 12, z: 0 },   // Secondary Drying
    { x: 16, z: 0 }    // Output Collection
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
      {/* Conveyor Belt - Widened to accommodate 6.4-unit tray */}
      <mesh position={[-2, -0.05, 0]} receiveShadow>
        <boxGeometry args={[40, 0.1, 7]} />
        <meshStandardMaterial 
          color="#2C3E50" 
          metalness={0.1} 
          roughness={0.9}
        />
      </mesh>

      {/* Conveyor Belt Rails - Widened */}
      <mesh position={[-2, 0, 3.5]} castShadow>
        <boxGeometry args={[40, 0.05, 0.1]} />
        <meshStandardMaterial color="#34495E" />
      </mesh>
      <mesh position={[-2, 0, -3.5]} castShadow>
        <boxGeometry args={[40, 0.05, 0.1]} />
        <meshStandardMaterial color="#34495E" />
      </mesh>

      {/* Process Stations */}
      {steps.map((step, index) => {
        const pos = stationPositions[index];
        const isActive = getStationGlow(index);
        const stationColor = getStationColor(index);
        
        return (
          <group key={step.id} position={[pos.x, 0, pos.z]}>
            {/* Station Name Label */}
            <Text
              position={[0, 2.5, 0]}
              rotation={[0, 0, 0]}
              fontSize={0.3}
              color={isActive ? stationColor : '#FFFFFF'}
              anchorX="center"
              anchorY="middle"
            >
              {step.name}
            </Text>

            {/* Station Base - Enlarged to fully accommodate 6.4x3.2 tray */}
            <mesh position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[7, 1.2, 4]} />
              <meshStandardMaterial 
                color={stationColor}
                metalness={0.3}
                roughness={0.7}
                emissive={isActive ? stationColor : '#000000'}
                emissiveIntensity={isActive ? 0.2 : 0}
              />
            </mesh>

            {/* Station Top Details */}
            <mesh position={[0, 1.2, 0]} castShadow>
              <boxGeometry args={[6.5, 0.2, 3.5]} />
              <meshStandardMaterial 
                color={isActive ? '#FFFFFF' : '#BDC3C7'}
                emissive={isActive ? '#FFFFFF' : '#000000'}
                emissiveIntensity={isActive ? 0.1 : 0}
              />
            </mesh>

            {/* Station Indicator Light */}
            <mesh position={[0, 1.5, 0]} castShadow>
              <sphereGeometry args={[0.15, 8, 8]} />
              <meshStandardMaterial 
                color={stationColor}
                emissive={stationColor}
                emissiveIntensity={isActive ? 0.8 : 0.1}
              />
            </mesh>

            {/* Progress Ring Base */}
            {isActive && (
              <mesh position={[0, 1.5, 0]} rotation={[Math.PI/2, 0, 0]}>
                <ringGeometry args={[0.2, 0.25, 32]} />
                <meshStandardMaterial 
                  color={stationColor}
                  emissive={stationColor}
                  emissiveIntensity={0.6}
                  transparent
                  opacity={0.7}
                />
              </mesh>
            )}

            {/* Station-specific Equipment */}
            {index === 0 && ( // Loading Station - Green with worker area
              <mesh position={[0, 1.8, 0]} castShadow>
                <boxGeometry args={[2.5, 0.8, 2.5]} />
                <meshStandardMaterial color="#27AE60" />
              </mesh>
            )}
            
            {index === 1 && ( // Pre-wash Chamber - Cyan with spray nozzles and water effects
              <>
                <mesh position={[0, 1.5, 0]} castShadow>
                  <boxGeometry args={[1, 0.8, 1]} />
                  <meshStandardMaterial color="#3498DB" />
                </mesh>
                <mesh position={[0, 1.8, 0]} castShadow>
                  <cylinderGeometry args={[0.05, 0.05, 0.3, 8]} />
                  <meshStandardMaterial color="#2980B9" />
                </mesh>
                {/* Water spray effect */}
                {isActive && (
                  <group position={[0, 1.8, 0]}>
                    {Array.from({length: 8}, (_, i) => (
                      <mesh key={i} position={[Math.cos(i * Math.PI / 4) * 0.3, -0.2 - i * 0.05, Math.sin(i * Math.PI / 4) * 0.3]}>
                        <sphereGeometry args={[0.02, 6, 6]} />
                        <meshStandardMaterial 
                          color="#85C1E9" 
                          transparent 
                          opacity={0.7}
                          emissive="#85C1E9"
                          emissiveIntensity={0.3}
                        />
                      </mesh>
                    ))}
                  </group>
                )}
              </>
            )}
            
            {index === 2 && ( // Robot Pick - Orange robotic arm base
              <>
                <mesh position={[0, 1.8, 0]} castShadow>
                  <boxGeometry args={[2.0, 1.5, 2.0]} />
                  <meshStandardMaterial color="#F39C12" />
                </mesh>
                {/* Robot gripper */}
                {isActive && (
                  <group position={[1.1, 2.2, 0]}>
                    <mesh position={[0, 0.1, 0]} castShadow>
                      <boxGeometry args={[0.1, 0.2, 0.05]} />
                      <meshStandardMaterial color="#D35400" />
                    </mesh>
                    <mesh position={[0, -0.1, 0]} castShadow>
                      <boxGeometry args={[0.1, 0.2, 0.05]} />
                      <meshStandardMaterial color="#D35400" />
                    </mesh>
                  </group>
                )}
              </>
            )}

            {index === 3 && ( // Bundle Fixture - Purple clamping mechanism with clamping animation
              <>
                <mesh position={[0, 1.7, 0]} castShadow>
                  <boxGeometry args={[2.0, 0.5, 1.5]} />
                  <meshStandardMaterial color="#9B59B6" />
                </mesh>
                <mesh 
                  position={[isActive ? -0.2 : -0.6, 1.9, 0]} 
                  castShadow
                >
                  <boxGeometry args={[0.15, 0.5, 1.2]} />
                  <meshStandardMaterial color="#8E44AD" />
                </mesh>
                <mesh 
                  position={[isActive ? 0.2 : 0.6, 1.9, 0]} 
                  castShadow
                >
                  <boxGeometry args={[0.15, 0.5, 1.2]} />
                  <meshStandardMaterial color="#8E44AD" />
                </mesh>
                {/* Pressure indicators */}
                {isActive && (
                  <group position={[0, 2.0, 0]}>
                    {Array.from({length: 4}, (_, i) => (
                      <mesh key={i} position={[
                        Math.cos(i * Math.PI / 2) * 0.3,
                        0.1,
                        Math.sin(i * Math.PI / 2) * 0.3
                      ]}>
                        <sphereGeometry args={[0.03, 6, 6]} />
                        <meshStandardMaterial 
                          color="#F39C12" 
                          emissive="#F39C12"
                          emissiveIntensity={0.7}
                        />
                      </mesh>
                    ))}
                  </group>
                )}
              </>
            )}

            {index === 4 && ( // Chemical Wash - Teal with large tank and bubbling effect
              <>
                <mesh position={[0, 1.6, 0]} castShadow>
                  <cylinderGeometry args={[0.6, 0.6, 1.2, 16]} />
                  <meshStandardMaterial color="#1ABC9C" />
                </mesh>
                <mesh position={[0, 2.2, 0]} castShadow>
                  <sphereGeometry args={[0.2, 8, 8]} />
                  <meshStandardMaterial color="#16A085" />
                </mesh>
                {/* Chemical bubbles handled by StationAnimations */}
              </>
            )}

            {index === 5 && ( // Primary Drying - Red with air vents and blowing animation
              <>
                <mesh position={[0, 1.8, 0]} castShadow>
                  <boxGeometry args={[2.0, 1.0, 2.0]} />
                  <meshStandardMaterial color="#E74C3C" />
                </mesh>
                {[-0.5, 0, 0.5].map((x, i) => (
                  <mesh key={i} position={[x, 2.3, 0]} castShadow>
                    <cylinderGeometry args={[0.08, 0.08, 0.3, 8]} />
                    <meshStandardMaterial color="#C0392B" />
                  </mesh>
                ))}
                {/* Air flow handled by StationAnimations */}
              </>
            )}

            {index === 6 && ( // Moisture Check - Dark with sensor dome
              <>
                <mesh position={[0, 1.7, 0]} castShadow>
                  <boxGeometry args={[2.5, 0.8, 2.5]} />
                  <meshStandardMaterial color="#34495E" />
                </mesh>
                <mesh position={[0, 2.2, 0]} castShadow>
                  <sphereGeometry args={[0.5, 16, 16]} />
                  <meshStandardMaterial color="#2C3E50" transparent opacity={0.7} />
                </mesh>
                {/* Scanning indicators */}
                {isActive && (
                  <mesh position={[0, 1.6, 0]} rotation={[Math.PI/2, 0, 0]}>
                    <ringGeometry args={[0.4, 0.45, 32]} />
                    <meshStandardMaterial 
                      color="#4DD0E1" 
                      emissive="#4DD0E1"
                      emissiveIntensity={0.5}
                      transparent
                      opacity={0.8}
                    />
                  </mesh>
                )}
              </>
            )}

            {index === 7 && ( // Conditioning Spray - Pink with mist nozzles and spray effect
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
                {/* Mist spray handled by StationAnimations */}
              </>
            )}

            {index === 8 && ( // Secondary Drying - Orange with IR heaters and heat animation
              <>
                <mesh position={[0, 1.9, 0]} castShadow>
                  <boxGeometry args={[2.2, 1.2, 1.8]} />
                  <meshStandardMaterial color="#FF9800" />
                </mesh>
                <mesh position={[0, 2.5, 0]} castShadow>
                  <boxGeometry args={[2.0, 0.15, 1.6]} />
                  <meshStandardMaterial 
                    color="#FF5722" 
                    emissive={isActive ? '#FF5722' : '#000000'}
                    emissiveIntensity={isActive ? 0.5 : 0}
                  />
                </mesh>
                {/* Heat waves handled by StationAnimations */}
              </>
            )}

            {index === 9 && ( // Output Collection - Gray with collection bin
              <>
                <mesh position={[0, 1.5, 0]} castShadow>
                  <boxGeometry args={[3.0, 1.0, 3.0]} />
                  <meshStandardMaterial color="#607D8B" />
                </mesh>
                <mesh position={[1.0, 1.3, 0]} castShadow>
                  <boxGeometry args={[1.8, 0.8, 1.8]} />
                  <meshStandardMaterial color="#455A64" />
                </mesh>
              </>
            )}

            {/* Station-specific animations */}
            <StationAnimations 
              index={index} 
              isActive={isActive} 
              stationColor={stationColor}
              currentStep={currentStep}
              elapsedTime={elapsedTime}
              stepDuration={steps[currentStep]?.duration || 1}
            />
            
            {/* Active station effects */}
            {isActive && (
              <>
                {/* Glowing base effect - Enlarged for bigger stations */}
                <mesh position={[0, 0.01, 0]}>
                  <cylinderGeometry args={[3.5, 3.5, 0.05, 32]} />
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
                  intensity={0.8} 
                  distance={5} 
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
        <group key={index} position={[stationPositions[index].x + 2, 0.8, 0]}>
          <mesh castShadow rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.15, 0.5, 8]} />
            <meshStandardMaterial 
              color={currentStep > index ? '#27AE60' : '#7F8C8D'}
              emissive={currentStep > index ? '#27AE60' : '#000000'}
              emissiveIntensity={currentStep > index ? 0.2 : 0}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}