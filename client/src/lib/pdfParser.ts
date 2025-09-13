import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';

// Set worker source for PDF.js
GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;

export interface PDFContent {
  text: string;
  pages: string[];
  metadata?: {
    title?: string;
    author?: string;
    subject?: string;
    creator?: string;
  };
}

export async function parsePDF(file: File): Promise<PDFContent> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await getDocument({ data: arrayBuffer }).promise;
    
    const pages: string[] = [];
    let fullText = '';
    
    // Extract text from each page
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      
      pages.push(pageText);
      fullText += pageText + '\n';
    }
    
    // Get metadata
    const metadata = await pdf.getMetadata();
    
    return {
      text: fullText.trim(),
      pages,
      metadata: {
        title: (metadata.info as any)?.Title,
        author: (metadata.info as any)?.Author,
        subject: (metadata.info as any)?.Subject,
        creator: (metadata.info as any)?.Creator
      }
    };
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function extractProcessSteps(text: string): string[] {
  const steps: string[] = [];
  
  // Common patterns for process steps
  const patterns = [
    /(?:step|stage|phase)\s*\d+[:\-\.]\s*(.+?)(?=(?:step|stage|phase)\s*\d+|$)/gi,
    /\d+\.\s*(.+?)(?=\d+\.|$)/g,
    /•\s*(.+?)(?=•|$)/g,
    /\-\s*(.+?)(?=\-|$)/g
  ];
  
  patterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      steps.push(...matches.map(match => match.trim()));
    }
  });
  
  return steps.filter(step => step.length > 10); // Filter out very short steps
}

export function extractComponentNames(text: string): string[] {
  const components: string[] = [];
  
  // Common industrial component patterns
  const componentPatterns = [
    /(?:robot|robotic)\s*(?:arm|manipulator)/gi,
    /(?:conveyor|belt|transport)/gi,
    /(?:wash|washing|cleaning)\s*(?:station|chamber|module)/gi,
    /(?:dry|drying|dryer)\s*(?:station|chamber|unit)/gi,
    /(?:spray|nozzle|jet)\s*(?:system|module)/gi,
    /(?:sensor|detector|monitor)/gi,
    /(?:pump|motor|actuator)/gi,
    /(?:heater|heating)\s*(?:element|system)/gi,
    /(?:valve|solenoid)/gi,
    /(?:tray|fixture|clamp)/gi
  ];
  
  componentPatterns.forEach(pattern => {
    const matches = text.match(pattern);
    if (matches) {
      components.push(...matches.map(match => match.trim()));
    }
  });
  
  return Array.from(new Set(components)); // Remove duplicates
}
