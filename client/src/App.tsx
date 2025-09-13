import { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ProcessSimulator from "./components/ProcessSimulator";
import "@fontsource/inter";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div 
        className="w-full h-screen bg-gray-100 overflow-hidden"
        style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
      >
        <ProcessSimulator />
      </div>
    </QueryClientProvider>
  );
}

export default App;
