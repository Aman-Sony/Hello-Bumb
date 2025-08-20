import {
  users,
  patientProfiles,
  bystanderProfiles,
  documents,
  medications,
  medicationLogs,
  sleepLogs,
  diaryEntries,
  doctorMessages,
  aiConversations,
  dailyAdvice,
  type User,
  type UpsertUser,
  type PatientProfile,
  type InsertPatientProfile,
  type BystanderProfile,
  type InsertBystanderProfile,
  type Document,
  type InsertDocument,
  type Medication,
  type InsertMedication,
  type MedicationLog,
  type InsertMedicationLog,
  type SleepLog,
  type InsertSleepLog,
  type DiaryEntry,
  type InsertDiaryEntry,
  type DoctorMessage,
  type InsertDoctorMessage,
  type AiConversation,
  type InsertAiConversation,
  type DailyAdvice,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Patient profile operations
  getPatientProfile(userId: string): Promise<PatientProfile | undefined>;
  createPatientProfile(profile: InsertPatientProfile): Promise<PatientProfile>;
  updatePatientProfile(userId: string, profile: Partial<InsertPatientProfile>): Promise<PatientProfile>;
  
  // Bystander profile operations
  getBystanderProfile(userId: string): Promise<BystanderProfile | undefined>;
  createBystanderProfile(profile: InsertBystanderProfile): Promise<BystanderProfile>;
  connectBystanderToPatient(bystandardId: string, pin: string): Promise<BystanderProfile | null>;
  generateConnectionPin(bystandardId: string): Promise<string>;
  
  // Document operations
  createDocument(document: InsertDocument): Promise<Document>;
  getUserDocuments(userId: string): Promise<Document[]>;
  deleteDocument(id: string, userId: string): Promise<boolean>;
  
  // Medication operations
  createMedication(medication: InsertMedication): Promise<Medication>;
  getPatientMedications(patientId: string): Promise<Medication[]>;
  updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication>;
  deleteMedication(id: string): Promise<boolean>;
  
  // Medication log operations
  createMedicationLog(log: InsertMedicationLog): Promise<MedicationLog>;
  getMedicationLogs(medicationId: string, limit?: number): Promise<MedicationLog[]>;
  
  // Sleep tracking operations
  createSleepLog(log: InsertSleepLog): Promise<SleepLog>;
  getPatientSleepLogs(patientId: string, limit?: number): Promise<SleepLog[]>;
  updateSleepLog(id: string, log: Partial<InsertSleepLog>): Promise<SleepLog>;
  
  // Diary operations
  createDiaryEntry(entry: InsertDiaryEntry): Promise<DiaryEntry>;
  getPatientDiaryEntries(patientId: string, limit?: number): Promise<DiaryEntry[]>;
  updateDiaryEntry(id: string, entry: Partial<InsertDiaryEntry>): Promise<DiaryEntry>;
  deleteDiaryEntry(id: string): Promise<boolean>;
  
  // Doctor messaging operations
  createDoctorMessage(message: InsertDoctorMessage): Promise<DoctorMessage>;
  getPatientMessages(patientId: string, limit?: number): Promise<DoctorMessage[]>;
  markMessageAsRead(id: string): Promise<boolean>;
  
  // AI conversation operations
  createAiConversation(conversation: InsertAiConversation): Promise<AiConversation>;
  getUserAiConversations(userId: string, limit?: number): Promise<AiConversation[]>;
  
  // Daily advice operations
  getDailyAdviceForPatient(patientId: string): Promise<DailyAdvice[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Patient profile operations
  async getPatientProfile(userId: string): Promise<PatientProfile | undefined> {
    const [profile] = await db.select().from(patientProfiles).where(eq(patientProfiles.userId, userId));
    return profile;
  }

  async createPatientProfile(profile: InsertPatientProfile): Promise<PatientProfile> {
    const [newProfile] = await db.insert(patientProfiles).values(profile).returning();
    return newProfile;
  }

  async updatePatientProfile(userId: string, profile: Partial<InsertPatientProfile>): Promise<PatientProfile> {
    const [updated] = await db
      .update(patientProfiles)
      .set({ ...profile, updatedAt: new Date() })
      .where(eq(patientProfiles.userId, userId))
      .returning();
    return updated;
  }

  // Bystander profile operations
  async getBystanderProfile(userId: string): Promise<BystanderProfile | undefined> {
    const [profile] = await db.select().from(bystanderProfiles).where(eq(bystanderProfiles.userId, userId));
    return profile;
  }

  async createBystanderProfile(profile: InsertBystanderProfile): Promise<BystanderProfile> {
    const [newProfile] = await db.insert(bystanderProfiles).values(profile).returning();
    return newProfile;
  }

  async connectBystanderToPatient(bystandardId: string, pin: string): Promise<BystanderProfile | null> {
    // Find patient with the connection pin
    const [patientProfile] = await db
      .select()
      .from(bystanderProfiles)
      .where(eq(bystanderProfiles.connectionPin, pin));
    
    if (!patientProfile) return null;

    // Update bystander with connection
    const [updated] = await db
      .update(bystanderProfiles)
      .set({
        connectedPatientId: patientProfile.connectedPatientId,
        isConnected: true,
        updatedAt: new Date(),
      })
      .where(eq(bystanderProfiles.id, bystandardId))
      .returning();
    
    return updated;
  }

  async generateConnectionPin(bystandardId: string): Promise<string> {
    const pin = Math.random().toString(36).substr(2, 8).toUpperCase();
    await db
      .update(bystanderProfiles)
      .set({ connectionPin: pin, updatedAt: new Date() })
      .where(eq(bystanderProfiles.id, bystandardId));
    return pin;
  }

  // Document operations
  async createDocument(document: InsertDocument): Promise<Document> {
    const [newDocument] = await db.insert(documents).values(document).returning();
    return newDocument;
  }

  async getUserDocuments(userId: string): Promise<Document[]> {
    return await db.select().from(documents).where(eq(documents.userId, userId)).orderBy(desc(documents.uploadedAt));
  }

  async deleteDocument(id: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(documents)
      .where(and(eq(documents.id, id), eq(documents.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Medication operations
  async createMedication(medication: InsertMedication): Promise<Medication> {
    const [newMedication] = await db.insert(medications).values(medication).returning();
    return newMedication;
  }

  async getPatientMedications(patientId: string): Promise<Medication[]> {
    return await db
      .select()
      .from(medications)
      .where(and(eq(medications.patientId, patientId), eq(medications.isActive, true)))
      .orderBy(desc(medications.createdAt));
  }

  async updateMedication(id: string, medication: Partial<InsertMedication>): Promise<Medication> {
    const [updated] = await db
      .update(medications)
      .set(medication)
      .where(eq(medications.id, id))
      .returning();
    return updated;
  }

  async deleteMedication(id: string): Promise<boolean> {
    const [updated] = await db
      .update(medications)
      .set({ isActive: false })
      .where(eq(medications.id, id))
      .returning();
    return !!updated;
  }

  // Medication log operations
  async createMedicationLog(log: InsertMedicationLog): Promise<MedicationLog> {
    const [newLog] = await db.insert(medicationLogs).values(log).returning();
    return newLog;
  }

  async getMedicationLogs(medicationId: string, limit: number = 30): Promise<MedicationLog[]> {
    return await db
      .select()
      .from(medicationLogs)
      .where(eq(medicationLogs.medicationId, medicationId))
      .orderBy(desc(medicationLogs.takenAt))
      .limit(limit);
  }

  // Sleep tracking operations
  async createSleepLog(log: InsertSleepLog): Promise<SleepLog> {
    const [newLog] = await db.insert(sleepLogs).values(log).returning();
    return newLog;
  }

  async getPatientSleepLogs(patientId: string, limit: number = 30): Promise<SleepLog[]> {
    return await db
      .select()
      .from(sleepLogs)
      .where(eq(sleepLogs.patientId, patientId))
      .orderBy(desc(sleepLogs.date))
      .limit(limit);
  }

  async updateSleepLog(id: string, log: Partial<InsertSleepLog>): Promise<SleepLog> {
    const [updated] = await db
      .update(sleepLogs)
      .set(log)
      .where(eq(sleepLogs.id, id))
      .returning();
    return updated;
  }

  // Diary operations
  async createDiaryEntry(entry: InsertDiaryEntry): Promise<DiaryEntry> {
    const [newEntry] = await db.insert(diaryEntries).values(entry).returning();
    return newEntry;
  }

  async getPatientDiaryEntries(patientId: string, limit: number = 20): Promise<DiaryEntry[]> {
    return await db
      .select()
      .from(diaryEntries)
      .where(eq(diaryEntries.patientId, patientId))
      .orderBy(desc(diaryEntries.date))
      .limit(limit);
  }

  async updateDiaryEntry(id: string, entry: Partial<InsertDiaryEntry>): Promise<DiaryEntry> {
    const [updated] = await db
      .update(diaryEntries)
      .set({ ...entry, updatedAt: new Date() })
      .where(eq(diaryEntries.id, id))
      .returning();
    return updated;
  }

  async deleteDiaryEntry(id: string): Promise<boolean> {
    const result = await db.delete(diaryEntries).where(eq(diaryEntries.id, id)).returning();
    return result.length > 0;
  }

  // Doctor messaging operations
  async createDoctorMessage(message: InsertDoctorMessage): Promise<DoctorMessage> {
    const [newMessage] = await db.insert(doctorMessages).values(message).returning();
    return newMessage;
  }

  async getPatientMessages(patientId: string, limit: number = 50): Promise<DoctorMessage[]> {
    return await db
      .select()
      .from(doctorMessages)
      .where(eq(doctorMessages.patientId, patientId))
      .orderBy(desc(doctorMessages.createdAt))
      .limit(limit);
  }

  async markMessageAsRead(id: string): Promise<boolean> {
    const [updated] = await db
      .update(doctorMessages)
      .set({ isRead: true })
      .where(eq(doctorMessages.id, id))
      .returning();
    return !!updated;
  }

  // AI conversation operations
  async createAiConversation(conversation: InsertAiConversation): Promise<AiConversation> {
    const [newConversation] = await db.insert(aiConversations).values(conversation).returning();
    return newConversation;
  }

  async getUserAiConversations(userId: string, limit: number = 50): Promise<AiConversation[]> {
    return await db
      .select()
      .from(aiConversations)
      .where(eq(aiConversations.userId, userId))
      .orderBy(desc(aiConversations.createdAt))
      .limit(limit);
  }

  // Daily advice operations
  async getDailyAdviceForPatient(patientId: string): Promise<DailyAdvice[]> {
    return await db
      .select()
      .from(dailyAdvice)
      .where(eq(dailyAdvice.patientId, patientId))
      .orderBy(desc(dailyAdvice.createdAt))
      .limit(5);
  }
}

export const storage = new DatabaseStorage();
