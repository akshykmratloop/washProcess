import { useThree } from "@react-three/fiber";
import { Eye, Home, Maximize2, Focus } from "lucide-react";
import * as THREE from "three";

export default function CameraControls() {
  const { camera, controls } = useThree();

  const setCameraPosition = (position: [number, number, number], target: [number, number, number] = [0, 0, 0]) => {
    camera.position.set(...position);
    if (controls && 'target' in controls && 'update' in controls) {
      (controls as any).target.set(...target);
      (controls as any).update();
    }
  };

  const views = [
    {
      name: "Overview",
      icon: Home,
      position: [15, 10, 15] as [number, number, number],
      target: [0, 2, 0] as [number, number, number]
    },
    {
      name: "Loading Station",
      icon: Eye,
      position: [-8, 5, 8] as [number, number, number],
      target: [-8, 2, 0] as [number, number, number]
    },
    {
      name: "Wash Station",
      icon: Focus,
      position: [0, 5, 8] as [number, number, number],
      target: [0, 2, 0] as [number, number, number]
    },
    {
      name: "Drying Station",
      icon: Maximize2,
      position: [8, 5, 8] as [number, number, number],
      target: [8, 2, 0] as [number, number, number]
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 min-w-48">
      <h3 className="text-lg font-semibold mb-3" style={{ color: "#2C3E50" }}>
        Camera Views
      </h3>
      
      <div className="space-y-2">
        {views.map((view, index) => {
          const IconComponent = view.icon;
          return (
            <button
              key={index}
              onClick={() => setCameraPosition(view.position, view.target)}
              className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-left"
            >
              <IconComponent size={18} style={{ color: "#34495E" }} />
              <span className="text-sm font-medium">{view.name}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t">
        <p className="text-xs text-gray-500">
          Use mouse to orbit, zoom, and pan the view
        </p>
      </div>
    </div>
  );
}
