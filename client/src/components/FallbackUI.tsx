import { useState } from "react";
import { AlertTriangle, Monitor } from "lucide-react";
import PDFUploader from "./PDFUploader";
import ControlPanel from "./ControlPanel";
import EventLogger from "./EventLogger";

interface FallbackUIProps {
  onComplete: () => void;
}

export default function FallbackUI({ onComplete }: FallbackUIProps) {
  const [showPDFUploader, setShowPDFUploader] = useState(true);

  return (
    <div className="w-full h-full bg-gray-100 relative">
      {/* WebGL Not Available Notice */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-2xl mx-4">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-yellow-100 rounded-full">
              <AlertTriangle size={32} className="text-yellow-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">3D Visualization Unavailable</h2>
              <p className="text-gray-600">WebGL is not supported in this environment</p>
            </div>
          </div>

          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Monitor size={20} className="text-blue-600" />
              <h3 className="font-semibold text-blue-800">PDF Analysis Still Available</h3>
            </div>
            <p className="text-blue-700 text-sm">
              You can still upload and analyze PDF documents to extract process steps and information. 
              The 3D visualization requires WebGL support which is currently unavailable.
            </p>
          </div>

          <div className="text-sm text-gray-600 mb-6">
            <p className="mb-2"><strong>To enable 3D visualization:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Use Chrome, Firefox, or Safari browser</li>
              <li>Enable hardware acceleration in browser settings</li>
              <li>Update your graphics drivers</li>
              <li>Try running in a desktop browser instead of mobile</li>
            </ul>
          </div>

          <button
            onClick={() => setShowPDFUploader(true)}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Analyze PDF Document
          </button>
        </div>
      </div>

      {/* PDF Uploader Overlay */}
      {showPDFUploader && (
        <div className="absolute inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <PDFUploader onComplete={() => {
            setShowPDFUploader(false);
            onComplete();
          }} />
        </div>
      )}

      {/* Control Panel */}
      <div className="absolute top-4 left-4 z-10">
        <ControlPanel />
      </div>

      {/* Event Logger */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <EventLogger />
      </div>
    </div>
  );
}