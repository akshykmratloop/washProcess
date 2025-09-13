import pdfParse from 'pdf-parse';
import { analyzeProcessText, ProcessAnalysisResult } from './openai';

export interface PDFMetadata {
  title?: string;
  author?: string;
  subject?: string;
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
}

export interface ParsedPDF {
  text: string;
  pages: number;
  metadata: PDFMetadata;
}

export async function parsePDFBuffer(buffer: Buffer): Promise<ParsedPDF> {
  try {
    const data = await pdfParse(buffer);
    
    return {
      text: data.text.trim(),
      pages: data.numpages,
      metadata: {
        title: data.info?.Title,
        author: data.info?.Author,
        subject: data.info?.Subject,
        creator: data.info?.Creator,
        producer: data.info?.Producer,
        creationDate: data.info?.CreationDate ? new Date(data.info.CreationDate) : undefined,
        modificationDate: data.info?.ModDate ? new Date(data.info.ModDate) : undefined
      }
    };
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function analyzePDFProcess(buffer: Buffer): Promise<ProcessAnalysisResult> {
  try {
    console.log('Parsing PDF buffer...');
    const parsedPDF = await parsePDFBuffer(buffer);
    
    console.log(`PDF parsed successfully: ${parsedPDF.pages} pages, ${parsedPDF.text.length} characters`);
    
    if (!parsedPDF.text || parsedPDF.text.length < 50) {
      throw new Error('PDF appears to be empty or contains no readable text');
    }
    
    console.log('Analyzing process with AI...');
    const processData = await analyzeProcessText(parsedPDF.text, {
      title: parsedPDF.metadata.title,
      author: parsedPDF.metadata.author,
      subject: parsedPDF.metadata.subject
    });
    
    console.log(`Process analysis complete: ${processData.steps.length} steps identified`);
    return processData;
    
  } catch (error) {
    console.error('PDF process analysis error:', error);
    throw new Error(`Failed to analyze PDF process: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function extractProcessKeywords(text: string): {
  processes: string[];
  components: string[];
  actions: string[];
} {
  // Industrial process keywords
  const processKeywords = [
    'manufacturing', 'assembly', 'production', 'processing', 'automation',
    'cleaning', 'washing', 'drying', 'heating', 'cooling', 'mixing',
    'sorting', 'packaging', 'inspection', 'testing', 'quality control'
  ];
  
  const componentKeywords = [
    'robot', 'conveyor', 'pump', 'motor', 'valve', 'sensor', 'actuator',
    'heater', 'cooler', 'tank', 'chamber', 'station', 'module', 'unit',
    'arm', 'gripper', 'nozzle', 'jet', 'blower', 'filter', 'separator'
  ];
  
  const actionKeywords = [
    'load', 'unload', 'pick', 'place', 'move', 'transport', 'position',
    'spray', 'wash', 'rinse', 'dry', 'heat', 'cool', 'mix', 'blend',
    'sort', 'inspect', 'test', 'verify', 'measure', 'control', 'monitor'
  ];
  
  const lowerText = text.toLowerCase();
  
  return {
    processes: processKeywords.filter(keyword => lowerText.includes(keyword)),
    components: componentKeywords.filter(keyword => lowerText.includes(keyword)),
    actions: actionKeywords.filter(keyword => lowerText.includes(keyword))
  };
}

export function validatePDFContent(text: string): {
  isValid: boolean;
  confidence: number;
  issues: string[];
} {
  const issues: string[] = [];
  let confidence = 1.0;
  
  // Check minimum length
  if (text.length < 100) {
    issues.push('Document appears to be very short');
    confidence -= 0.3;
  }
  
  // Check for process-related content
  const keywords = extractProcessKeywords(text);
  const totalKeywords = keywords.processes.length + keywords.components.length + keywords.actions.length;
  
  if (totalKeywords < 3) {
    issues.push('Document may not contain industrial process information');
    confidence -= 0.4;
  }
  
  // Check for sequential indicators
  const sequentialPatterns = [
    /step\s*\d+/gi,
    /stage\s*\d+/gi,
    /phase\s*\d+/gi,
    /\d+\.\s/g,
    /first|second|third|next|then|finally/gi
  ];
  
  const hasSequentialContent = sequentialPatterns.some(pattern => pattern.test(text));
  if (!hasSequentialContent) {
    issues.push('Document may not contain sequential process steps');
    confidence -= 0.2;
  }
  
  return {
    isValid: confidence > 0.4,
    confidence: Math.max(0, confidence),
    issues
  };
}
