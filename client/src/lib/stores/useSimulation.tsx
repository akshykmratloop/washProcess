import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export interface ProcessStep {
  name: string;
  description: string;
  duration: number;
  components: string[];
  sensors?: string[];
  bundlePosition?: [number, number, number];
}

export interface ProcessData {
  title: string;
  description: string;
  steps: ProcessStep[];
  sensors: string[];
  components: string[];
}

export interface EventLogEntry {
  id: string;
  timestamp: number;
  type: 'info' | 'warning' | 'error' | 'success';
  message: string;
}

interface SimulationState {
  // Process data
  processData: ProcessData | null;
  isAnalyzing: boolean;
  
  // Simulation state
  isRunning: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
  
  // 3D state
  robotPosition: [number, number, number];
  bundlePosition: [number, number, number];
  
  // Event logging
  eventLog: EventLogEntry[];
  
  // Actions
  analyzeDocument: (file: File) => Promise<void>;
  start: () => void;
  pause: () => void;
  stop: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
  nextStep: () => void;
  previousStep: () => void;
  setRobotPosition: (position: [number, number, number]) => void;
  setBundlePosition: (position: [number, number, number]) => void;
  addEvent: (type: EventLogEntry['type'], message: string) => void;
}

export const useSimulation = create<SimulationState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    processData: {
      title: "Automatic Filament Cleaning & Conditioning Machine",
      description: "Complete process flow for filament cleaning and conditioning",
      steps: [
        {
          name: "Operator Load",
          description: "Operator places 6 loaded trays into the loading station",
          duration: 30,
          components: ["Loading Station", "Trays"],
          bundlePosition: [-8, 2.5, 0]
        },
        {
          name: "Tray Indexing",
          description: "Conveyor indexes the first tray into wash position",
          duration: 10,
          components: ["Indexing Conveyor"],
          bundlePosition: [-6, 2.5, 0]
        },
        {
          name: "Pre-wash Jets",
          description: "Timed jet spray removes dust and debris",
          duration: 15,
          components: ["Pre-wash Chamber", "Spray Jets"],
          bundlePosition: [-4, 2.5, 0]
        },
        {
          name: "Robotic Pick",
          description: "Robot picks bundle and places in clamping fixture",
          duration: 20,
          components: ["Robotic Arm", "Bundle Fixture"],
          bundlePosition: [-2, 3, 0]
        },
        {
          name: "Chemical Wash",
          description: "Programmable spray cycle with caustic solution",
          duration: 45,
          components: ["Wash Station", "Chemical System"],
          bundlePosition: [0, 2.5, 0]
        },
        {
          name: "Primary Drying",
          description: "Air knives and blowers remove moisture",
          duration: 30,
          components: ["Air Knives", "Hot Air System"],
          bundlePosition: [2, 2.5, 0]
        },
        {
          name: "Moisture Check",
          description: "Moisture sensor verifies drying level",
          duration: 5,
          components: ["Moisture Sensor"],
          sensors: ["Moisture_Sensor"],
          bundlePosition: [4, 2.5, 0]
        },
        {
          name: "Conditioning Spray",
          description: "Metered oil/water solution applied as fine mist",
          duration: 20,
          components: ["Conditioning Station", "Mist System"],
          bundlePosition: [6, 2.5, 0]
        },
        {
          name: "Secondary Drying",
          description: "Low-temp drying to set coating",
          duration: 25,
          components: ["IR Heaters", "Drying Chamber"],
          bundlePosition: [8, 2.5, 0]
        },
        {
          name: "Robotic Unload",
          description: "Robot removes bundle to output tray",
          duration: 15,
          components: ["Robotic Arm", "Output Tray"],
          bundlePosition: [10, 2.5, 0]
        }
      ],
      sensors: ["Tray_Present", "Bundle_Present", "Moisture_Sensor", "Temperature", "Flow_Meter"],
      components: ["Loading Station", "Robotic Arm", "Wash Station", "Drying Station", "Conditioning Station"]
    },
    isAnalyzing: false,
    
    isRunning: false,
    currentStep: 0,
    totalSteps: 10,
    speed: 1.0,
    
    robotPosition: [-4, 2, 0],
    bundlePosition: [-8, 2.5, 0],
    
    eventLog: [],
    
    // Actions
    analyzeDocument: async (file: File) => {
      set({ isAnalyzing: true });
      get().addEvent('info', `Analyzing document: ${file.name}`);
      
      try {
        const formData = new FormData();
        formData.append('pdf', file);
        
        const response = await fetch('/api/analyze-process', {
          method: 'POST',
          body: formData,
        });
        
        if (!response.ok) {
          throw new Error(`Analysis failed: ${response.statusText}`);
        }
        
        const processData = await response.json();
        
        set({ 
          processData,
          totalSteps: processData.steps.length,
          isAnalyzing: false
        });
        
        get().addEvent('success', `Process analysis complete: ${processData.steps.length} steps identified`);
      } catch (error) {
        get().addEvent('error', `Analysis failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        set({ isAnalyzing: false });
        throw error;
      }
    },
    
    start: () => {
      set({ isRunning: true });
      get().addEvent('info', 'Simulation started');
    },
    
    pause: () => {
      set({ isRunning: false });
      get().addEvent('info', 'Simulation paused');
    },
    
    stop: () => {
      set({ isRunning: false, currentStep: 0 });
      get().addEvent('info', 'Simulation stopped');
    },
    
    reset: () => {
      set({ 
        isRunning: false, 
        currentStep: 0,
        robotPosition: [-4, 2, 0],
        bundlePosition: [-8, 2.5, 0]
      });
      get().addEvent('info', 'Simulation reset');
    },
    
    setSpeed: (speed: number) => {
      set({ speed });
      get().addEvent('info', `Simulation speed set to ${speed}x`);
    },
    
    nextStep: () => {
      const { currentStep, totalSteps, processData } = get();
      if (currentStep < totalSteps) {
        const newStep = currentStep + 1;
        const stepData = processData?.steps[newStep - 1];
        
        set({ currentStep: newStep });
        
        if (stepData) {
          get().addEvent('info', `Step ${newStep}: ${stepData.name}`);
          if (stepData.bundlePosition) {
            set({ bundlePosition: stepData.bundlePosition });
          }
        }
      }
    },
    
    previousStep: () => {
      const { currentStep } = get();
      if (currentStep > 0) {
        const newStep = currentStep - 1;
        set({ currentStep: newStep });
        get().addEvent('info', `Moved to step ${newStep}`);
      }
    },
    
    setRobotPosition: (position: [number, number, number]) => {
      set({ robotPosition: position });
    },
    
    setBundlePosition: (position: [number, number, number]) => {
      set({ bundlePosition: position });
    },
    
    addEvent: (type: EventLogEntry['type'], message: string) => {
      const event: EventLogEntry = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        type,
        message
      };
      
      set(state => ({
        eventLog: [...state.eventLog, event].slice(-50) // Keep last 50 events
      }));
    }
  }))
);

// Auto-advance simulation when running
let simulationInterval: NodeJS.Timeout | null = null;

useSimulation.subscribe(
  (state) => ({ isRunning: state.isRunning, speed: state.speed }),
  ({ isRunning, speed }) => {
    if (simulationInterval) {
      clearInterval(simulationInterval);
      simulationInterval = null;
    }
    
    if (isRunning) {
      simulationInterval = setInterval(() => {
        const state = useSimulation.getState();
        if (state.currentStep < state.totalSteps) {
          state.nextStep();
        } else {
          state.pause();
        }
      }, 3000 / speed); // Base 3 seconds per step, adjusted by speed
    }
  }
);
