import { useEffect, useRef } from "react";
import { useSimulation } from "../lib/stores/useSimulation";
import { ScrollArea } from "./ui/scroll-area";

export default function EventLogger() {
  const { eventLog, currentStep, processData } = useSimulation();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [eventLog]);

  const getCurrentStepName = () => {
    if (!processData?.steps || currentStep === 0) return "Ready";
    return processData.steps[currentStep - 1]?.name || "Unknown Step";
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4 h-48">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold" style={{ color: "#2C3E50" }}>
          Event Log
        </h3>
        <div className="text-sm px-3 py-1 rounded-full" style={{ backgroundColor: "#27AE60", color: "white" }}>
          {getCurrentStepName()}
        </div>
      </div>
      
      <ScrollArea className="h-32">
        <div ref={scrollRef} className="space-y-1">
          {eventLog.length === 0 ? (
            <p className="text-gray-500 text-sm italic">No events logged yet...</p>
          ) : (
            eventLog.map((event, index) => (
              <div
                key={index}
                className={`text-sm p-2 rounded ${
                  event.type === 'error' 
                    ? 'bg-red-50 text-red-700 border-l-4 border-red-400'
                    : event.type === 'warning'
                    ? 'bg-yellow-50 text-yellow-700 border-l-4 border-yellow-400'
                    : event.type === 'success'
                    ? 'bg-green-50 text-green-700 border-l-4 border-green-400'
                    : 'bg-blue-50 text-blue-700 border-l-4 border-blue-400'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="flex-1">{event.message}</span>
                  <span className="text-xs opacity-75 ml-2">
                    {new Date(event.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
