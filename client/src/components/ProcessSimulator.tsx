import { Suspense, useState, useRef, useEffect, Component, ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import FilamentMachine from "./FilamentMachine";
import ControlPanel from "./ControlPanel";
import EventLogger from "./EventLogger";
import CameraControls from "./CameraControls";
import PDFUploader from "./PDFUploader";
import FallbackUI from "./FallbackUI";
import { useSimulation } from "../lib/stores/useSimulation";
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

export default function ProcessSimulator() {
  const { processData, isAnalyzing } = useSimulation();
  const [showPDFUploader, setShowPDFUploader] = useState(!processData);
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
    return <FallbackUI onComplete={() => setShowPDFUploader(false)} />;
  }

  // Create conservative WebGL renderer
  const createRenderer = (canvas: HTMLCanvasElement) => {
    try {
      // Try to get WebGL context with fallback chain
      const context = canvas.getContext('webgl') || 
                     canvas.getContext('experimental-webgl') || 
                     canvas.getContext('webgl2');
      
      const rendererOptions = {
        canvas,
        antialias: false,
        alpha: false,
        stencil: false,
        depth: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false,
        ...(context && { context })
      };
      
      const renderer = new THREE.WebGLRenderer(rendererOptions);
      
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
      {/* PDF Uploader Overlay */}
      {showPDFUploader && (
        <div className="absolute inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <PDFUploader onComplete={() => setShowPDFUploader(false)} />
        </div>
      )}

      {/* Main 3D Viewport */}
      <div className="w-full h-full relative">
        <CanvasErrorBoundary fallback={<FallbackUI onComplete={() => setShowPDFUploader(false)} />}>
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
            <FilamentMachine />
            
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
          <ControlPanel />
        </div>

        <div className="absolute top-4 right-4 z-10">
          <CameraControls onCameraChange={handleCameraChange} />
        </div>

        <div className="absolute bottom-4 left-4 right-4 z-10">
          <EventLogger />
        </div>

        {/* Upload Button */}
        {!showPDFUploader && (
          <button
            onClick={() => setShowPDFUploader(true)}
            className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            Upload New PDF
          </button>
        )}

        {/* Loading Overlay */}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-black bg-opacity-30 z-40 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg shadow-lg">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-700">Analyzing process document...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
