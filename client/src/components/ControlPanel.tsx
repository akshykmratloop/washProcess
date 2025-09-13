import { useState } from "react";
import { Play, Pause, Square, RotateCcw, Settings } from "lucide-react";
import { useSimulation } from "../lib/stores/useSimulation";

export default function ControlPanel() {
  const {
    isRunning,
    currentStep,
    totalSteps,
    speed,
    start,
    pause,
    stop,
    reset,
    setSpeed,
    nextStep,
    previousStep
  } = useSimulation();

  const [showSettings, setShowSettings] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 min-w-64">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800" style={{ color: "#2C3E50" }}>
          Process Control
        </h3>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Main Controls */}
      <div className="grid grid-cols-4 gap-2 mb-4">
        <button
          onClick={isRunning ? pause : start}
          className="flex items-center justify-center p-3 rounded-lg transition-colors"
          style={{ 
            backgroundColor: isRunning ? "#E74C3C" : "#27AE60",
            color: "white"
          }}
        >
          {isRunning ? <Pause size={18} /> : <Play size={18} />}
        </button>

        <button
          onClick={stop}
          className="flex items-center justify-center p-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
        >
          <Square size={18} />
        </button>

        <button
          onClick={reset}
          className="flex items-center justify-center p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RotateCcw size={18} />
        </button>

        <button
          onClick={nextStep}
          disabled={isRunning}
          className="flex items-center justify-center p-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
        >
          Step
        </button>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Progress</span>
          <span>{currentStep} / {totalSteps}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="h-2 rounded-full transition-all duration-300"
            style={{ 
              width: `${(currentStep / totalSteps) * 100}%`,
              backgroundColor: "#27AE60"
            }}
          />
        </div>
      </div>

      {/* Speed Control */}
      {showSettings && (
        <div className="border-t pt-4">
          <label className="block text-sm text-gray-600 mb-2">
            Simulation Speed: {speed}x
          </label>
          <input
            type="range"
            min="0.1"
            max="3"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0.1x</span>
            <span>3x</span>
          </div>
        </div>
      )}

      {/* Step Controls */}
      <div className="flex gap-2 mt-4">
        <button
          onClick={previousStep}
          disabled={isRunning || currentStep === 0}
          className="flex-1 p-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors disabled:opacity-50"
        >
          Previous
        </button>
        <button
          onClick={nextStep}
          disabled={isRunning || currentStep === totalSteps}
          className="flex-1 p-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
