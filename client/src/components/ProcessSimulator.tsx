import { Suspense, useState, useRef, useEffect, Component, ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import EnhancedFilamentMachine from "./EnhancedFilamentMachine";
import ProcessIndicatorPanel from "./ProcessIndicatorPanel";
import EventLogger from "./EventLogger";
import CameraControls from "./CameraControls";
import FallbackUI from "./FallbackUI";
import { useFilamentProcess } from "../lib/stores/useFilamentProcess";
import { useFrame } from "@react-three/fiber";
import { useWebGLSupport } from "../hooks/useWebGLSupport";

// Error boundary for Canvas component
class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('[Canvas] Error boundary caught:', error, errorInfo);
  }

  render() {
    if ((this.state as any).hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Camera Controller component that runs inside the Canvas
function CameraController({ 
  targetPosition, 
  targetLookAt 
}: { 
  targetPosition: [number, number, number] | null;
  targetLookAt: [number, number, number] | null;
}) {
  const { camera, controls } = useThree();

  useEffect(() => {
    if (targetPosition && camera) {
      camera.position.set(...targetPosition);
      if (controls && 'target' in controls && 'update' in controls) {
        if (targetLookAt) {
          (controls as any).target.set(...targetLookAt);
        }
        (controls as any).update();
      }
    }
  }, [targetPosition, targetLookAt, camera, controls]);

  return null;
}

// Game loop component to update process timing
function ProcessGameLoop() {
  const { updateTime } = useFilamentProcess();
  
  useFrame((state, delta) => {
    updateTime(delta);
  });
  
  return null;
}

export default function ProcessSimulator() {
  const [cameraPosition, setCameraPosition] = useState<[number, number, number] | null>(null);
  const [cameraTarget, setCameraTarget] = useState<[number, number, number] | null>(null);
  const webglSupported = useWebGLSupport();

  const handleCameraChange = (position: [number, number, number], target: [number, number, number]) => {
    setCameraPosition(position);
    setCameraTarget(target);
  };

  // Show loading while checking WebGL support
  if (webglSupported === null) {
    return (
      <div className="w-full h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-700">Initializing 3D environment...</p>
        </div>
      </div>
    );
  }

  // Show fallback UI if WebGL is not supported
  if (webglSupported === false) {
    return <FallbackUI onComplete={() => {}} />;
  }

  // Create conservative WebGL renderer
  const createRenderer = (canvas: HTMLCanvasElement | OffscreenCanvas) => {
    try {
      // Let Three.js choose the appropriate WebGL context automatically
      // since r163+ requires WebGL 2 and will handle context selection
      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        stencil: false,
        depth: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false
      });
      
      // Log renderer capabilities for debugging
      console.log('[WebGL] Renderer initialized:', {
        isWebGL2: renderer.capabilities.isWebGL2,
        precision: renderer.capabilities.precision,
        maxAnisotropy: renderer.capabilities.getMaxAnisotropy()
      });
      
      return renderer;
    } catch (error) {
      console.error('[WebGL] Renderer creation failed:', error);
      throw error;
    }
  };

  return (
    <div className="relative w-full h-full">

      {/* Main 3D Viewport */}
      <div className="w-full h-full relative">
        <CanvasErrorBoundary fallback={<FallbackUI onComplete={() => {}} />}>
          <Canvas
            shadows={false}
            dpr={[1, 1]}
            gl={createRenderer}
            camera={{ position: [15, 10, 15], fov: 50 }}
            style={{ background: "#ECF0F1" }}
          >
          <PerspectiveCamera makeDefault position={[15, 10, 15]} />
          
          {/* Lighting Setup */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[20, 20, 10]}
            intensity={1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={50}
            shadow-camera-left={-20}
            shadow-camera-right={20}
            shadow-camera-top={20}
            shadow-camera-bottom={-20}
          />
          <pointLight position={[0, 10, 0]} intensity={0.5} />

          <Suspense fallback={null}>
            <EnhancedFilamentMachine />
            <ProcessGameLoop />
            
            {/* Ground Plane */}
            <mesh receiveShadow position={[0, -0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[50, 50]} />
              <meshLambertMaterial color="#34495E" />
            </mesh>

            {/* Camera Controller */}
            <CameraController 
              targetPosition={cameraPosition} 
              targetLookAt={cameraTarget} 
            />
          </Suspense>

          <OrbitControls
            makeDefault
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            maxPolarAngle={Math.PI / 2.2}
            minDistance={5}
            maxDistance={50}
          />
        </Canvas>
        </CanvasErrorBoundary>

        {/* Floating UI Panels */}
        <div className="absolute top-4 left-4 z-10">
          <ProcessIndicatorPanel />
        </div>

        <div className="absolute top-4 right-4 z-10">
          <CameraControls onCameraChange={handleCameraChange} />
        </div>

        <div className="absolute bottom-4 left-4 right-4 z-10">
          <EventLogger />
        </div>

      </div>
    </div>
  );
}
