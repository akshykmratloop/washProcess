import { ProcessData, ProcessStep } from './stores/useSimulation';

export interface AnalysisRequest {
  text: string;
  metadata?: {
    title?: string;
    author?: string;
    subject?: string;
  };
}

export async function analyzeProcessWithAI(request: AnalysisRequest): Promise<ProcessData> {
  try {
    const response = await fetch('/api/analyze-process-text', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
    
    if (!response.ok) {
      throw new Error(`Analysis failed: ${response.statusText}`);
    }
    
    const analysisResult = await response.json();
    
    // Validate and transform the result
    return transformAnalysisResult(analysisResult);
  } catch (error) {
    console.error('Process analysis error:', error);
    throw new Error(`Failed to analyze process: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

function transformAnalysisResult(result: any): ProcessData {
  // Ensure required fields exist and have proper types
  const steps: ProcessStep[] = (result.steps || []).map((step: any, index: number) => ({
    name: step.name || `Step ${index + 1}`,
    description: step.description || '',
    duration: Math.max(5, step.duration || 30), // Minimum 5 seconds
    components: Array.isArray(step.components) ? step.components : [],
    sensors: Array.isArray(step.sensors) ? step.sensors : undefined,
    bundlePosition: calculateBundlePosition(index, result.steps?.length || 1)
  }));
  
  return {
    title: result.title || 'Industrial Process',
    description: result.description || 'Automated industrial process flow',
    steps,
    sensors: Array.isArray(result.sensors) ? result.sensors : [],
    components: Array.isArray(result.components) ? result.components : []
  };
}

function calculateBundlePosition(stepIndex: number, totalSteps: number): [number, number, number] {
  // Calculate position along the machine based on step progress
  const progress = stepIndex / Math.max(1, totalSteps - 1);
  const xPosition = -8 + (progress * 18); // Move from -8 to +10
  
  return [xPosition, 2.5, 0];
}

export function validateProcessData(data: any): boolean {
  return (
    data &&
    typeof data.title === 'string' &&
    typeof data.description === 'string' &&
    Array.isArray(data.steps) &&
    data.steps.every((step: any) => 
      step &&
      typeof step.name === 'string' &&
      typeof step.description === 'string' &&
      typeof step.duration === 'number'
    )
  );
}
