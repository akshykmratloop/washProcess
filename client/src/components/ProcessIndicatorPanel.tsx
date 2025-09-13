import React from 'react';
import { useFilamentProcess } from '../lib/stores/useFilamentProcess';

export default function ProcessIndicatorPanel() {
  const { 
    steps, 
    currentStep, 
    isRunning, 
    isPaused, 
    elapsedTime, 
    totalProgress,
    trayWeight,
    processSpeed,
    startProcess, 
    pauseProcess, 
    stopProcess, 
    resetProcess,
    setProcessSpeed 
  } = useFilamentProcess();

  const currentStepData = currentStep >= 0 ? steps[currentStep] : null;
  const stepProgress = currentStepData ? Math.min((elapsedTime / currentStepData.duration) * 100, 100) : 0;

  return (
    <div className="bg-slate-800 text-white p-4 rounded-lg shadow-lg min-w-80 max-h-96 overflow-y-auto">
      <h2 className="text-xl font-bold mb-4 text-center">Filament Process Monitor</h2>
      
      {/* Process Controls */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={startProcess}
          disabled={isRunning}
          className="bg-green-600 hover:bg-green-700 disabled:bg-gray-500 px-3 py-1 rounded text-sm transition-colors"
        >
          Start
        </button>
        <button
          onClick={pauseProcess}
          disabled={!isRunning}
          className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-500 px-3 py-1 rounded text-sm transition-colors"
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
        <button
          onClick={stopProcess}
          disabled={!isRunning}
          className="bg-red-600 hover:bg-red-700 disabled:bg-gray-500 px-3 py-1 rounded text-sm transition-colors"
        >
          Stop
        </button>
        <button
          onClick={resetProcess}
          className="bg-slate-600 hover:bg-slate-700 px-3 py-1 rounded text-sm transition-colors"
        >
          Reset
        </button>
      </div>

      {/* Speed Control */}
      <div className="mb-4">
        <label className="text-sm text-gray-300 block mb-1">Process Speed: {processSpeed}x</label>
        <input
          type="range"
          min="0.1"
          max="5.0"
          step="0.1"
          value={processSpeed}
          onChange={(e) => setProcessSpeed(parseFloat(e.target.value))}
          className="w-full"
        />
      </div>

      {/* Tray Info */}
      <div className="bg-slate-700 p-3 rounded mb-4">
        <div className="text-sm">
          <div className="flex justify-between mb-1">
            <span>Tray Weight:</span>
            <span className="text-green-400">{trayWeight} kg</span>
          </div>
          <div className="flex justify-between mb-1">
            <span>Overall Progress:</span>
            <span className="text-blue-400">{totalProgress.toFixed(1)}%</span>
          </div>
          {currentStepData && (
            <div className="flex justify-between">
              <span>Step Progress:</span>
              <span className="text-yellow-400">{stepProgress.toFixed(1)}%</span>
            </div>
          )}
        </div>
      </div>

      {/* Current Step Display */}
      {currentStepData && isRunning && (
        <div className="bg-slate-700 p-3 rounded mb-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{currentStepData.icon}</span>
            <div>
              <h3 className="font-semibold text-sm">{currentStepData.name}</h3>
              <p className="text-xs text-gray-300">{currentStepData.description}</p>
            </div>
          </div>
          <div className="w-full bg-slate-600 rounded-full h-2">
            <div 
              className="h-2 rounded-full transition-all duration-200"
              style={{ 
                width: `${stepProgress}%`,
                backgroundColor: currentStepData.color
              }}
            />
          </div>
          <div className="text-xs text-center mt-1 text-gray-400">
            {elapsedTime.toFixed(1)}s / {currentStepData.duration}s
          </div>
        </div>
      )}

      {/* Process Steps List */}
      <div className="space-y-2">
        {steps.map((step, index) => {
          const isCompleted = currentStep > index;
          const isCurrent = currentStep === index;
          const isUpcoming = currentStep < index;

          return (
            <div 
              key={step.id} 
              className={`flex items-center gap-3 p-2 rounded transition-colors ${
                isCurrent 
                  ? 'bg-slate-600 border-l-4' 
                  : isCompleted 
                    ? 'bg-slate-700' 
                    : 'bg-slate-800'
              }`}
              style={{
                borderLeftColor: isCurrent ? step.color : 'transparent'
              }}
            >
              {/* Checkbox/Status */}
              <div className="flex-shrink-0">
                {isCompleted ? (
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                ) : isCurrent ? (
                  <div 
                    className="w-5 h-5 rounded-full border-2 animate-pulse"
                    style={{ borderColor: step.color }}
                  >
                    <div 
                      className="w-full h-full rounded-full"
                      style={{ 
                        backgroundColor: step.color,
                        opacity: 0.3
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-gray-500"></div>
                )}
              </div>

              {/* Step Info */}
              <div className="flex-grow min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{step.icon}</span>
                  <div className="min-w-0">
                    <h4 className="text-sm font-medium truncate">{step.name}</h4>
                    <p className="text-xs text-gray-400">{step.description}</p>
                  </div>
                </div>
              </div>

              {/* Duration */}
              <div className="text-xs text-gray-400 flex-shrink-0">
                {step.duration}s
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}