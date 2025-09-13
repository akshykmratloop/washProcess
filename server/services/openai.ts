import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "default_key"
});

export interface ProcessAnalysisResult {
  title: string;
  description: string;
  steps: {
    name: string;
    description: string;
    duration: number;
    components: string[];
    sensors?: string[];
  }[];
  sensors: string[];
  components: string[];
}

export async function analyzeProcessText(
  text: string, 
  metadata?: { title?: string; author?: string; subject?: string }
): Promise<ProcessAnalysisResult> {
  try {
    const prompt = `Analyze the following technical document and extract a detailed process workflow. 
    Focus on identifying sequential steps, components, sensors, and timing information.
    
    Document Title: ${metadata?.title || 'Unknown'}
    Document Subject: ${metadata?.subject || 'Process Documentation'}
    
    Document Text:
    ${text}
    
    Please extract and structure the process information as JSON with the following format:
    {
      "title": "Process name",
      "description": "Brief process overview",
      "steps": [
        {
          "name": "Step name",
          "description": "Detailed step description",
          "duration": number_in_seconds,
          "components": ["component1", "component2"],
          "sensors": ["sensor1", "sensor2"] // optional
        }
      ],
      "sensors": ["all_sensors_mentioned"],
      "components": ["all_components_mentioned"]
    }
    
    Guidelines:
    - Extract sequential process steps in logical order
    - Estimate realistic durations in seconds (5-120 seconds per step)
    - Identify physical components like robots, conveyors, pumps, heaters
    - List sensors like temperature, pressure, flow, position sensors
    - Focus on industrial automation and manufacturing processes
    - If no clear process is found, create a reasonable interpretation
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025
      messages: [
        {
          role: "system",
          content: "You are an expert in industrial process analysis and automation systems. Analyze technical documents to extract structured process workflows with accurate component and sensor identification."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
      max_tokens: 2000
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    // Validate and ensure required fields
    const processData: ProcessAnalysisResult = {
      title: result.title || metadata?.title || 'Industrial Process',
      description: result.description || 'Automated industrial process workflow',
      steps: Array.isArray(result.steps) ? result.steps.map((step: any, index: number) => ({
        name: step.name || `Step ${index + 1}`,
        description: step.description || 'Process step',
        duration: Math.max(5, Math.min(120, step.duration || 30)),
        components: Array.isArray(step.components) ? step.components : [],
        sensors: Array.isArray(step.sensors) && step.sensors.length > 0 ? step.sensors : undefined
      })) : [],
      sensors: Array.isArray(result.sensors) ? result.sensors : [],
      components: Array.isArray(result.components) ? result.components : []
    };
    
    console.log(`Process analysis complete: ${processData.steps.length} steps identified`);
    return processData;
    
  } catch (error) {
    console.error('OpenAI analysis error:', error);
    
    // Fallback to basic text processing if AI fails
    return await fallbackTextAnalysis(text, metadata);
  }
}

async function fallbackTextAnalysis(
  text: string, 
  metadata?: { title?: string; author?: string; subject?: string }
): Promise<ProcessAnalysisResult> {
  console.log('Using fallback text analysis');
  
  // Basic pattern matching for process steps
  const stepPatterns = [
    /(?:step|stage|phase)\s*\d+[:\-\.]\s*(.+?)(?=(?:step|stage|phase)\s*\d+|$)/gi,
    /\d+\.\s*(.+?)(?=\d+\.|$)/g,
    /•\s*(.+?)(?=•|$)/g
  ];
  
  const steps: any[] = [];
  let stepIndex = 1;
  
  stepPatterns.forEach(pattern => {
    const matches = [...text.matchAll(pattern)];
    matches.forEach(match => {
      if (match[1] && match[1].trim().length > 10) {
        steps.push({
          name: `Step ${stepIndex}: ${match[1].trim().substring(0, 50)}`,
          description: match[1].trim(),
          duration: 30,
          components: extractComponents(match[1]),
          sensors: extractSensors(match[1])
        });
        stepIndex++;
      }
    });
  });
  
  // If no steps found, create basic workflow
  if (steps.length === 0) {
    steps.push(
      {
        name: "Process Initialization",
        description: "System startup and preparation",
        duration: 15,
        components: ["Control System"],
        sensors: ["System Status"]
      },
      {
        name: "Material Loading",
        description: "Load materials into the system",
        duration: 30,
        components: ["Loading Station"],
        sensors: ["Position Sensor"]
      },
      {
        name: "Process Execution",
        description: "Execute main process operations",
        duration: 60,
        components: ["Processing Unit"],
        sensors: ["Process Monitor"]
      },
      {
        name: "Quality Check",
        description: "Verify process completion and quality",
        duration: 20,
        components: ["Quality Station"],
        sensors: ["Quality Sensor"]
      },
      {
        name: "Material Unloading",
        description: "Remove processed materials",
        duration: 25,
        components: ["Unloading Station"],
        sensors: ["Completion Sensor"]
      }
    );
  }
  
  return {
    title: metadata?.title || 'Industrial Process',
    description: 'Automated process workflow extracted from document',
    steps,
    sensors: [...new Set(steps.flatMap(s => s.sensors || []))],
    components: [...new Set(steps.flatMap(s => s.components || []))]
  };
}

function extractComponents(text: string): string[] {
  const componentPatterns = [
    /robot/gi, /conveyor/gi, /pump/gi, /motor/gi, /valve/gi,
    /heater/gi, /sensor/gi, /actuator/gi, /cylinder/gi, /arm/gi
  ];
  
  const components: string[] = [];
  componentPatterns.forEach(pattern => {
    if (pattern.test(text)) {
      const match = text.match(pattern);
      if (match) {
        components.push(match[0]);
      }
    }
  });
  
  return components;
}

function extractSensors(text: string): string[] {
  const sensorPatterns = [
    /temperature/gi, /pressure/gi, /flow/gi, /position/gi,
    /proximity/gi, /level/gi, /speed/gi, /torque/gi
  ];
  
  const sensors: string[] = [];
  sensorPatterns.forEach(pattern => {
    if (pattern.test(text)) {
      const match = text.match(pattern);
      if (match) {
        sensors.push(match[0] + ' Sensor');
      }
    }
  });
  
  return sensors.length > 0 ? sensors : undefined;
}
