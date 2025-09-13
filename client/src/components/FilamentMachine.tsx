import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Box, Cylinder, Sphere } from "@react-three/drei";
import * as THREE from "three";
import { useSimulation } from "../lib/stores/useSimulation";

export default function FilamentMachine() {
  const {
    currentStep,
    isRunning,
    processData,
    robotPosition,
    setRobotPosition,
    bundlePosition,
    setBundlePosition
  } = useSimulation();

  const robotArmRef = useRef<THREE.Group>(null);
  const bundleRef = useRef<THREE.Mesh>(null);

  // Animation logic
  useFrame((state, delta) => {
    if (!isRunning || !processData) return;

    const step = processData.steps[currentStep - 1];
    if (!step) return;

    // Animate robot arm based on current step
    if (robotArmRef.current && step.name.toLowerCase().includes('pick')) {
      const targetY = Math.sin(state.clock.elapsedTime * 2) * 0.5 + 2;
      robotArmRef.current.position.y = THREE.MathUtils.lerp(
        robotArmRef.current.position.y,
        targetY,
        delta * 2
      );
    }

    // Animate bundle movement
    if (bundleRef.current && step.bundlePosition) {
      bundleRef.current.position.lerp(
        new THREE.Vector3(...step.bundlePosition),
        delta * 2
      );
    }
  });

  return (
    <group>
      {/* Base Platform */}
      <Box
        position={[0, 0.5, 0]}
        args={[20, 1, 12]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#34495E" metalness={0.3} roughness={0.7} />
      </Box>

      {/* Loading Station */}
      <group position={[-8, 1, 0]}>
        <Box args={[3, 2, 3]} position={[0, 1, 0]} castShadow>
          <meshStandardMaterial color="#2C3E50" />
        </Box>
        {/* Loading Station Label */}
        <mesh position={[0, 2.1, 0]}>
          <boxGeometry args={[1.5, 0.2, 0.1]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        
        {/* Trays */}
        {Array.from({ length: 6 }).map((_, i) => (
          <Box
            key={i}
            position={[i * 0.8 - 2, 2.2, 0]}
            args={[0.7, 0.1, 2]}
            castShadow
          >
            <meshStandardMaterial color="#95A5A6" />
          </Box>
        ))}
      </group>

      {/* Robotic Arm */}
      <group ref={robotArmRef} position={[-4, 2, 0]}>
        {/* Base */}
        <Cylinder args={[0.5, 0.5, 1]} position={[0, 0.5, 0]} castShadow>
          <meshStandardMaterial color="#E74C3C" />
        </Cylinder>
        
        {/* Arm Segments */}
        <Box args={[0.3, 3, 0.3]} position={[0, 2.5, 0]} castShadow>
          <meshStandardMaterial color="#E74C3C" />
        </Box>
        
        <Box args={[2, 0.3, 0.3]} position={[1, 4, 0]} castShadow>
          <meshStandardMaterial color="#E74C3C" />
        </Box>
        
        {/* Gripper */}
        <Box args={[0.2, 0.5, 0.2]} position={[2, 3.7, 0]} castShadow>
          <meshStandardMaterial color="#34495E" />
        </Box>
      </group>

      {/* Wash Station */}
      <group position={[0, 1, 0]}>
        <Box args={[3, 3, 3]} position={[0, 1.5, 0]} castShadow>
          <meshStandardMaterial color="#3498DB" />
        </Box>
        
        {/* Spray Jets */}
        {Array.from({ length: 4 }).map((_, i) => (
          <Cylinder
            key={i}
            args={[0.1, 0.1, 0.5]}
            position={[Math.cos(i * Math.PI / 2) * 1.2, 3, Math.sin(i * Math.PI / 2) * 1.2]}
            rotation={[0, i * Math.PI / 2, Math.PI / 2]}
            castShadow
          >
            <meshStandardMaterial color="#2C3E50" />
          </Cylinder>
        ))}
        
        {/* Water Effects */}
        {currentStep === 4 && isRunning && (
          <group>
            {Array.from({ length: 20 }).map((_, i) => (
              <Sphere
                key={i}
                args={[0.05]}
                position={[
                  (Math.random() - 0.5) * 2,
                  3 + Math.random() * 2,
                  (Math.random() - 0.5) * 2
                ]}
              >
                <meshStandardMaterial color="#87CEEB" transparent opacity={0.6} />
              </Sphere>
            ))}
          </group>
        )}
      </group>

      {/* Primary Drying Station */}
      <group position={[4, 1, 0]}>
        <Box args={[3, 2.5, 3]} position={[0, 1.25, 0]} castShadow>
          <meshStandardMaterial color="#F39C12" />
        </Box>
        
        {/* Air Knives */}
        <Box args={[2.5, 0.2, 0.3]} position={[0, 2.6, 1]} castShadow>
          <meshStandardMaterial color="#2C3E50" />
        </Box>
        <Box args={[2.5, 0.2, 0.3]} position={[0, 2.6, -1]} castShadow>
          <meshStandardMaterial color="#2C3E50" />
        </Box>
      </group>

      {/* Secondary Drying Station */}
      <group position={[8, 1, 0]}>
        <Box args={[3, 2.5, 3]} position={[0, 1.25, 0]} castShadow>
          <meshStandardMaterial color="#E67E22" />
        </Box>
        
        {/* IR Heaters */}
        {Array.from({ length: 4 }).map((_, i) => (
          <Box
            key={i}
            args={[0.5, 0.1, 0.5]}
            position={[i * 0.7 - 1, 2.8, 0]}
            castShadow
          >
            <meshStandardMaterial 
              color="#FF6B6B" 
              emissive={currentStep === 7 && isRunning ? "#FF3333" : "#000000"}
              emissiveIntensity={0.3}
            />
          </Box>
        ))}
      </group>

      {/* Bundle being processed */}
      <mesh ref={bundleRef} position={[-8, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 1.5]} />
        <meshStandardMaterial color="#8E44AD" />
      </mesh>

      {/* Conveyor System */}
      <group position={[0, 1.1, 0]}>
        {Array.from({ length: 10 }).map((_, i) => (
          <Box
            key={i}
            args={[1.5, 0.1, 0.5]}
            position={[i * 2 - 8, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color="#7F8C8D" />
          </Box>
        ))}
      </group>

      {/* Sensors */}
      {processData?.sensors?.map((sensor, index) => (
        <Sphere
          key={index}
          args={[0.1]}
          position={[
            -6 + index * 4,
            3,
            2
          ]}
          castShadow
        >
          <meshStandardMaterial 
            color="#27AE60"
            emissive={isRunning ? "#00FF00" : "#000000"}
            emissiveIntensity={0.2}
          />
        </Sphere>
      ))}
    </group>
  );
}
