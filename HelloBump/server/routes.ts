import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { getPregnancyAdvice, generateDailyAdvice } from "./openai";
import multer from "multer";
import path from "path";
import { insertPatientProfileSchema, insertBystanderProfileSchema, insertMedicationSchema, insertSleepLogSchema, insertDiaryEntrySchema, insertDoctorMessageSchema } from "@shared/schema";
import { WebSocketServer } from 'ws';

// Configure multer for file uploads
const storage_multer = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`)
  }
});

const upload = multer({ 
  storage: storage_multer,
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and PDF files are allowed.'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get associated profiles
      let profile = null;
      if (user.userType === 'patient') {
        profile = await storage.getPatientProfile(userId);
      } else if (user.userType === 'bystander') {
        profile = await storage.getBystanderProfile(userId);
      }

      res.json({ ...user, profile });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile setup
  app.post('/api/user/setup', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { userType } = req.body;

      // Update user type
      await storage.upsertUser({
        id: userId,
        email: req.user.claims.email,
        firstName: req.user.claims.first_name,
        lastName: req.user.claims.last_name,
        profileImageUrl: req.user.claims.profile_image_url,
        userType
      });

      res.json({ success: true, userType });
    } catch (error) {
      console.error("Error setting up user:", error);
      res.status(500).json({ message: "Failed to setup user" });
    }
  });

  // Patient profile routes
  app.post('/api/patient/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = insertPatientProfileSchema.parse({ ...req.body, userId });
      
      const profile = await storage.createPatientProfile(profileData);
      res.json(profile);
    } catch (error) {
      console.error("Error creating patient profile:", error);
      res.status(500).json({ message: "Failed to create patient profile" });
    }
  });

  app.put('/api/patient/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = req.body;
      
      const profile = await storage.updatePatientProfile(userId, profileData);
      res.json(profile);
    } catch (error) {
      console.error("Error updating patient profile:", error);
      res.status(500).json({ message: "Failed to update patient profile" });
    }
  });

  // Bystander profile routes
  app.post('/api/bystander/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profileData = insertBystanderProfileSchema.parse({ ...req.body, userId });
      
      const profile = await storage.createBystanderProfile(profileData);
      res.json(profile);
    } catch (error) {
      console.error("Error creating bystander profile:", error);
      res.status(500).json({ message: "Failed to create bystander profile" });
    }
  });

  app.post('/api/bystander/generate-pin', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bystanderProfile = await storage.getBystanderProfile(userId);
      
      if (!bystanderProfile) {
        return res.status(404).json({ message: "Bystander profile not found" });
      }

      const pin = await storage.generateConnectionPin(bystanderProfile.id);
      res.json({ pin });
    } catch (error) {
      console.error("Error generating connection PIN:", error);
      res.status(500).json({ message: "Failed to generate connection PIN" });
    }
  });

  app.post('/api/bystander/connect', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { pin } = req.body;
      
      const bystanderProfile = await storage.getBystanderProfile(userId);
      if (!bystanderProfile) {
        return res.status(404).json({ message: "Bystander profile not found" });
      }

      const connectedProfile = await storage.connectBystanderToPatient(bystanderProfile.id, pin);
      if (!connectedProfile) {
        return res.status(404).json({ message: "Invalid PIN" });
      }

      res.json(connectedProfile);
    } catch (error) {
      console.error("Error connecting bystander:", error);
      res.status(500).json({ message: "Failed to connect to patient" });
    }
  });

  // Document upload routes
  app.post('/api/documents/upload', isAuthenticated, upload.single('document'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const document = await storage.createDocument({
        userId,
        fileName: file.originalname,
        fileSize: file.size,
        fileType: file.mimetype,
        documentType: req.body.documentType || 'general',
        filePath: file.path
      });

      res.json(document);
    } catch (error) {
      console.error("Error uploading document:", error);
      res.status(500).json({ message: "Failed to upload document" });
    }
  });

  app.get('/api/documents', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const documents = await storage.getUserDocuments(userId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.delete('/api/documents/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const success = await storage.deleteDocument(id, userId);
      if (!success) {
        return res.status(404).json({ message: "Document not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Medication routes
  app.post('/api/medications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientProfile = await storage.getPatientProfile(userId);
      
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      const medicationData = insertMedicationSchema.parse({ ...req.body, patientId: patientProfile.id });
      const medication = await storage.createMedication(medicationData);
      res.json(medication);
    } catch (error) {
      console.error("Error creating medication:", error);
      res.status(500).json({ message: "Failed to create medication" });
    }
  });

  app.get('/api/medications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientProfile = await storage.getPatientProfile(userId);
      
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      const medications = await storage.getPatientMedications(patientProfile.id);
      res.json(medications);
    } catch (error) {
      console.error("Error fetching medications:", error);
      res.status(500).json({ message: "Failed to fetch medications" });
    }
  });

  // Sleep tracking routes
  app.post('/api/sleep', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientProfile = await storage.getPatientProfile(userId);
      
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      const sleepData = insertSleepLogSchema.parse({ ...req.body, patientId: patientProfile.id });
      const sleepLog = await storage.createSleepLog(sleepData);
      res.json(sleepLog);
    } catch (error) {
      console.error("Error creating sleep log:", error);
      res.status(500).json({ message: "Failed to create sleep log" });
    }
  });

  app.get('/api/sleep', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientProfile = await storage.getPatientProfile(userId);
      
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      const sleepLogs = await storage.getPatientSleepLogs(patientProfile.id);
      res.json(sleepLogs);
    } catch (error) {
      console.error("Error fetching sleep logs:", error);
      res.status(500).json({ message: "Failed to fetch sleep logs" });
    }
  });

  // Diary routes
  app.post('/api/diary', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientProfile = await storage.getPatientProfile(userId);
      
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      const diaryData = insertDiaryEntrySchema.parse({ ...req.body, patientId: patientProfile.id });
      const entry = await storage.createDiaryEntry(diaryData);
      res.json(entry);
    } catch (error) {
      console.error("Error creating diary entry:", error);
      res.status(500).json({ message: "Failed to create diary entry" });
    }
  });

  app.get('/api/diary', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientProfile = await storage.getPatientProfile(userId);
      
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      const entries = await storage.getPatientDiaryEntries(patientProfile.id);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching diary entries:", error);
      res.status(500).json({ message: "Failed to fetch diary entries" });
    }
  });

  // AI chat routes
  app.post('/api/ai/chat', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { message } = req.body;
      
      const patientProfile = await storage.getPatientProfile(userId);
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      const advice = await getPregnancyAdvice(message, patientProfile);
      
      // Save conversation
      await storage.createAiConversation({
        userId,
        message,
        response: advice.response
      });

      res.json(advice);
    } catch (error) {
      console.error("Error processing AI chat:", error);
      res.status(500).json({ message: "Failed to process AI chat" });
    }
  });

  app.get('/api/ai/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getUserAiConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching AI conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  // Daily advice routes
  app.get('/api/advice/daily', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientProfile = await storage.getPatientProfile(userId);
      
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      // Generate AI advice
      const aiAdvice = await generateDailyAdvice(patientProfile);
      
      // Get existing advice from database
      const existingAdvice = await storage.getDailyAdviceForPatient(patientProfile.id);

      res.json({
        generated: aiAdvice,
        stored: existingAdvice
      });
    } catch (error) {
      console.error("Error fetching daily advice:", error);
      res.status(500).json({ message: "Failed to fetch daily advice" });
    }
  });

  // Doctor messaging routes
  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientProfile = await storage.getPatientProfile(userId);
      
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      const messageData = insertDoctorMessageSchema.parse({
        ...req.body,
        patientId: patientProfile.id,
        senderId: userId
      });
      
      const message = await storage.createDoctorMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(500).json({ message: "Failed to create message" });
    }
  });

  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientProfile = await storage.getPatientProfile(userId);
      
      if (!patientProfile) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      const messages = await storage.getPatientMessages(patientProfile.id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time messaging
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        // Broadcast to all connected clients (basic implementation)
        // In production, you'd want to implement user-specific rooms
        wss.clients.forEach((client) => {
          if (client.readyState === ws.OPEN) {
            client.send(JSON.stringify(message));
          }
        });
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  return httpServer;
}
