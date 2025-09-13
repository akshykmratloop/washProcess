import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { analyzePDFProcess } from "./services/pdfProcessor";
import { analyzeProcessText } from "./services/openai";

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // PDF upload and analysis endpoint
  app.post('/api/analyze-process', upload.single('pdf'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No PDF file provided' });
      }
      
      console.log(`Processing PDF: ${req.file.originalname} (${req.file.size} bytes)`);
      
      const processData = await analyzePDFProcess(req.file.buffer);
      
      res.json(processData);
    } catch (error) {
      console.error('PDF analysis error:', error);
      res.status(500).json({ 
        error: 'Failed to analyze PDF',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
  
  // Text analysis endpoint (for when PDF is already parsed)
  app.post('/api/analyze-process-text', async (req, res) => {
    try {
      const { text, metadata } = req.body;
      
      if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: 'Text content is required' });
      }
      
      console.log(`Analyzing process text (${text.length} characters)`);
      
      const processData = await analyzeProcessText(text, metadata);
      
      res.json(processData);
    } catch (error) {
      console.error('Text analysis error:', error);
      res.status(500).json({ 
        error: 'Failed to analyze process text',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
  
  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ 
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
