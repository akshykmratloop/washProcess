import { create } from 'zustand';

export interface ProcessStep {
  id: string;
  name: string;
  duration: number; // in seconds
  description: string;
  color: string;
  icon: string;
}

export interface ProcessState {
  steps: ProcessStep[];
  currentStep: number;
  isRunning: boolean;
  isPaused: boolean;
  elapsedTime: number;
  trayPosition: number;
  trayWeight: number; // in kg
  processSpeed: number;
  totalProgress: number;
}

interface ProcessActions {
  startProcess: () => void;
  pauseProcess: () => void;
  stopProcess: () => void;
  resetProcess: () => void;
  setProcessSpeed: (speed: number) => void;
  updateTime: (deltaTime: number) => void;
}

const PROCESS_STEPS: ProcessStep[] = [
  { id: 'loading', name: 'Loading Station', duration: 10, description: 'Manual loading', color: '#27AE60', icon: '📥' },
  { id: 'prewash', name: 'Pre-wash Chamber', duration: 8, description: 'Dust removal', color: '#3498DB', icon: '🚿' },
  { id: 'robotpick', name: 'Robot Pick', duration: 7, description: 'Bundle handling', color: '#F39C12', icon: '🤖' },
  { id: 'fixture', name: 'Bundle Fixture', duration: 2, description: 'Clamping', color: '#9B59B6', icon: '🔧' },
  { id: 'chemwash', name: 'Chemical Wash', duration: 8, description: 'Main cleaning', color: '#1ABC9C', icon: '🧪' },
  { id: 'primarydry', name: 'Primary Drying', duration: 7, description: 'Air knife drying', color: '#E74C3C', icon: '💨' },
  { id: 'moisture', name: 'Moisture Check', duration: 3, description: 'Sensor verification', color: '#34495E', icon: '💧' },
  { id: 'conditioning', name: 'Conditioning Spray', duration: 3, description: 'Oil/water mist', color: '#E91E63', icon: '💦' },
  { id: 'secondarydry', name: 'Secondary Drying', duration: 5, description: 'IR heating', color: '#FF9800', icon: '🔥' },
  { id: 'output', name: 'Output Collection', duration: 4, description: 'Robot unload', color: '#607D8B', icon: '📤' }
];

export const useFilamentProcess = create<ProcessState & ProcessActions>((set, get) => ({
  // Initial state
  steps: PROCESS_STEPS,
  currentStep: -1, // -1 means not started
  isRunning: false,
  isPaused: false,
  elapsedTime: 0,
  trayPosition: 0, // 0-100% along the conveyor
  trayWeight: 100, // kg
  processSpeed: 1.0, // 1x speed
  totalProgress: 0,

  // Actions
  startProcess: () => {
    set({
      isRunning: true,
      isPaused: false,
      currentStep: 0,
      elapsedTime: 0,
      trayPosition: 0,
      totalProgress: 0
    });
  },

  pauseProcess: () => {
    set(state => ({
      isPaused: !state.isPaused
    }));
  },

  stopProcess: () => {
    set({
      isRunning: false,
      isPaused: false,
      currentStep: -1,
      elapsedTime: 0,
      trayPosition: 0,
      totalProgress: 0
    });
  },

  resetProcess: () => {
    set({
      isRunning: false,
      isPaused: false,
      currentStep: -1,
      elapsedTime: 0,
      trayPosition: 0,
      totalProgress: 0
    });
  },

  setProcessSpeed: (speed: number) => {
    set({ processSpeed: Math.max(0.1, Math.min(5.0, speed)) });
  },

  updateTime: (deltaTime: number) => {
    const state = get();
    if (!state.isRunning || state.isPaused || state.currentStep === -1) return;

    const adjustedDelta = deltaTime * state.processSpeed;
    const newElapsedTime = state.elapsedTime + adjustedDelta;
    const currentStepData = state.steps[state.currentStep];
    
    if (!currentStepData) return;

    // Calculate tray position (moves continuously through the process)
    const totalDuration = state.steps.reduce((sum, step) => sum + step.duration, 0);
    const completedDuration = state.steps.slice(0, state.currentStep).reduce((sum, step) => sum + step.duration, 0);
    const currentStepProgress = Math.min(newElapsedTime / currentStepData.duration, 1);
    const overallProgress = (completedDuration + (currentStepProgress * currentStepData.duration)) / totalDuration;
    
    // Update state
    const updates: Partial<ProcessState> = {
      elapsedTime: newElapsedTime,
      trayPosition: overallProgress * 100,
      totalProgress: overallProgress * 100
    };

    // Check if current step is complete
    if (newElapsedTime >= currentStepData.duration) {
      if (state.currentStep < state.steps.length - 1) {
        // Move to next step
        updates.currentStep = state.currentStep + 1;
        updates.elapsedTime = 0;
      } else {
        // Process complete
        updates.isRunning = false;
        updates.currentStep = -1;
        updates.elapsedTime = 0;
        updates.trayPosition = 100;
        updates.totalProgress = 100;
      }
    }

    set(updates);
  }
}));