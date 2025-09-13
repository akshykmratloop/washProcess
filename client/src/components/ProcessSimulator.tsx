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
import { useWebGLSupport } from '../hooks/useWebGLSupport';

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
  // Retry counter for Canvas remounting with WebGL recovery
  const [retryCounter, setRetryCounter] = useState(0);
  const [forceWebGL1, setForceWebGL1] = useState(false);
  const [show2DFallback, setShow2DFallback] = useState(false);
  
  // Preflight WebGL detection
  const webglSupport = useWebGLSupport();

  const handleCameraChange = (position: [number, number, number], target: [number, number, number]) => {
    setCameraPosition(position);
    setCameraTarget(target);
  };

  const handleRetry = () => {
    console.log('[WebGL] Retrying Canvas initialization...');
    setShow2DFallback(false);
    setRetryCounter(count => count + 1);
  };
  
  const handleToggleWebGL1 = () => {
    console.log('[WebGL] Toggling WebGL mode...', { current: forceWebGL1 });
    setForceWebGL1(!forceWebGL1);
    setShow2DFallback(false);
    setRetryCounter(count => count + 1);
  };
  
  const handleShow2DFallback = () => {
    console.log('[WebGL] Switching to 2D fallback mode...');
    setShow2DFallback(true);
  };


  return (
    <div className="relative w-full h-full">

      {/* Main 3D Viewport with Comprehensive WebGL Detection */}
      <div className="w-full h-full relative">
        {/* Preflight WebGL detection with robust fallback */}
        {webglSupport === null ? (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <div className="text-gray-600">Detecting WebGL support...</div>
            </div>
          </div>
        ) : webglSupport === false || show2DFallback ? (
          <div className="w-full h-full flex flex-col">
            <div className="flex-1 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center m-4">
              <div className="text-center p-8">
                <div className="text-orange-600 text-lg font-semibold mb-4">
                  {webglSupport === false ? '3D Visualization Unavailable' : '2D Fallback Mode'}
                </div>
                <div className="text-gray-600 mb-6">
                  {webglSupport === false 
                    ? 'WebGL is not supported in this environment. The process simulator is running in 2D mode.' 
                    : 'Running in 2D mode. The enhanced filament process simulator features are available below.'}
                </div>
                <div className="space-x-4">
                  <button 
                    onClick={handleRetry}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    Retry WebGL
                  </button>
                  <button 
                    onClick={handleToggleWebGL1}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                  >
                    Try {forceWebGL1 ? 'WebGL2' : 'WebGL1'}
                  </button>
                </div>
              </div>
            </div>
            <div className="h-64 p-4 bg-white border-t">
              <ProcessIndicatorPanel onCameraChange={handleCameraChange} />
            </div>
          </div>
        ) : (
          <CanvasErrorBoundary 
            key={`canvas-error-boundary-${retryCounter}`}
            fallback={
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="text-red-600 text-lg font-semibold mb-4">WebGL Context Creation Failed</div>
                  <div className="text-gray-600 mb-6">WebGL is detected but context creation failed. This might be due to hardware limitations or driver issues.</div>
                  <div className="space-x-4 mb-4">
                    <button 
                      onClick={handleRetry}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    >
                      Retry 3D
                    </button>
                    <button 
                      onClick={handleToggleWebGL1}
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                    >
                      {forceWebGL1 ? 'Try WebGL2' : 'Try WebGL1'}
                    </button>
                  </div>
                  <button 
                    onClick={handleShow2DFallback}
                    className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                  >
                    Use 2D Mode
                  </button>
                </div>
              </div>
            }
          >
            <Canvas
            key={`canvas-${retryCounter}`}
            shadows={false}
            dpr={[1, 1]}
            gl={(canvas) => {
              console.log('[WebGL] Attempting explicit context creation...', { forceWebGL1 });
              const attrs = {
                antialias: false,
                alpha: false,
                depth: true,
                stencil: false,
                powerPreference: 'low-power',
                preserveDrawingBuffer: false,
                failIfMajorPerformanceCaveat: false
              };
              
              let ctx = null;
              if (!forceWebGL1) {
                ctx = canvas.getContext('webgl2', attrs);
                console.log('[WebGL] WebGL2 context attempt:', !!ctx);
              }
              
              if (!ctx) {
                ctx = canvas.getContext('webgl', attrs);
                console.log('[WebGL] WebGL1 context attempt:', !!ctx);
              }
              
              if (!ctx) {
                throw new Error('WebGL unavailable: both webgl2 and webgl contexts returned null');
              }
              
              const renderer = new THREE.WebGLRenderer({ canvas, context: ctx });
              console.log('[WebGL] Renderer created successfully:', {
                isWebGL2: renderer.capabilities.isWebGL2,
                precision: renderer.capabilities.precision,
                maxAnisotropy: renderer.capabilities.getMaxAnisotropy()
              });
              
              return renderer;
            }}
            onCreated={({ gl }) => {
              // Handle WebGL context loss/restoration
              const canvas = gl.domElement;
              
              const handleContextLost = (event: Event) => {
                event.preventDefault();
                console.warn('[WebGL] Context lost - this is normal during development');
              };
              
              const handleContextRestored = () => {
                console.info('[WebGL] Context restored - remounting Canvas');
                handleRetry();
              };
              
              canvas.addEventListener('webglcontextlost', handleContextLost);
              canvas.addEventListener('webglcontextrestored', handleContextRestored);
              
              // Cleanup listeners when component unmounts
              return () => {
                canvas.removeEventListener('webglcontextlost', handleContextLost);
                canvas.removeEventListener('webglcontextrestored', handleContextRestored);
              };
            }}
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
        )}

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
