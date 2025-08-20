import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  date,
  real,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  userType: varchar("user_type").notNull().default("patient"), // "patient" or "bystander"
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Patient profiles with pregnancy details
export const patientProfiles = pgTable("patient_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  pregnancyWeeks: integer("pregnancy_weeks"),
  dueDate: date("due_date"),
  previousPregnancies: integer("previous_pregnancies"),
  medicalHistory: jsonb("medical_history"), // Array of conditions
  currentMedications: jsonb("current_medications"), // Array of medications
  lifestyle: jsonb("lifestyle"), // Sleep, exercise, diet preferences
  emergencyContact: jsonb("emergency_contact"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Bystander profiles with connection details
export const bystanderProfiles = pgTable("bystander_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  relationshipType: varchar("relationship_type"), // "partner", "family", etc.
  connectedPatientId: varchar("connected_patient_id").references(() => patientProfiles.id),
  connectionPin: varchar("connection_pin").unique(),
  isConnected: boolean("is_connected").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Medical documents uploaded by users
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  fileName: varchar("file_name").notNull(),
  fileSize: integer("file_size"),
  fileType: varchar("file_type"),
  documentType: varchar("document_type"), // "prescription", "lab_report", "ultrasound", etc.
  filePath: varchar("file_path").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Daily advice and tips
export const dailyAdvice = pgTable("daily_advice", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => patientProfiles.id).notNull(),
  adviceType: varchar("advice_type"), // "nutrition", "exercise", "general", etc.
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Medication tracking
export const medications = pgTable("medications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => patientProfiles.id).notNull(),
  name: varchar("name").notNull(),
  dosage: varchar("dosage"),
  frequency: varchar("frequency"), // "daily", "twice_daily", etc.
  instructions: text("instructions"),
  startDate: date("start_date"),
  endDate: date("end_date"),
  reminderTimes: jsonb("reminder_times"), // Array of time strings
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Medication logs
export const medicationLogs = pgTable("medication_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  medicationId: varchar("medication_id").references(() => medications.id).notNull(),
  takenAt: timestamp("taken_at").notNull(),
  wasTaken: boolean("was_taken").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Sleep tracking
export const sleepLogs = pgTable("sleep_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => patientProfiles.id).notNull(),
  date: date("date").notNull(),
  bedtime: timestamp("bedtime"),
  wakeTime: timestamp("wake_time"),
  totalHours: real("total_hours"),
  quality: integer("quality"), // 1-10 scale
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Personal diary entries
export const diaryEntries = pgTable("diary_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => patientProfiles.id).notNull(),
  date: date("date").notNull(),
  title: varchar("title"),
  content: text("content").notNull(),
  mood: varchar("mood"), // "happy", "anxious", "excited", etc.
  symptoms: jsonb("symptoms"), // Array of symptom strings
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Doctor messages
export const doctorMessages = pgTable("doctor_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: varchar("patient_id").references(() => patientProfiles.id).notNull(),
  senderId: varchar("sender_id").references(() => users.id).notNull(),
  senderType: varchar("sender_type").notNull(), // "patient", "doctor", "bystander"
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// AI chat conversations
export const aiConversations = pgTable("ai_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  message: text("message").notNull(),
  response: text("response").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  patientProfile: one(patientProfiles),
  bystanderProfile: one(bystanderProfiles),
  documents: many(documents),
  doctorMessages: many(doctorMessages),
  aiConversations: many(aiConversations),
}));

export const patientProfilesRelations = relations(patientProfiles, ({ one, many }) => ({
  user: one(users, { fields: [patientProfiles.userId], references: [users.id] }),
  connectedBystanders: many(bystanderProfiles),
  dailyAdvice: many(dailyAdvice),
  medications: many(medications),
  sleepLogs: many(sleepLogs),
  diaryEntries: many(diaryEntries),
  doctorMessages: many(doctorMessages),
}));

export const bystanderProfilesRelations = relations(bystanderProfiles, ({ one }) => ({
  user: one(users, { fields: [bystanderProfiles.userId], references: [users.id] }),
  connectedPatient: one(patientProfiles, { fields: [bystanderProfiles.connectedPatientId], references: [patientProfiles.id] }),
}));

export const medicationsRelations = relations(medications, ({ one, many }) => ({
  patient: one(patientProfiles, { fields: [medications.patientId], references: [patientProfiles.id] }),
  logs: many(medicationLogs),
}));

export const medicationLogsRelations = relations(medicationLogs, ({ one }) => ({
  medication: one(medications, { fields: [medicationLogs.medicationId], references: [medications.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPatientProfileSchema = createInsertSchema(patientProfiles).omit({ id: true, createdAt: true, updatedAt: true });
export const insertBystanderProfileSchema = createInsertSchema(bystanderProfiles).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDocumentSchema = createInsertSchema(documents).omit({ id: true, uploadedAt: true });
export const insertMedicationSchema = createInsertSchema(medications).omit({ id: true, createdAt: true });
export const insertMedicationLogSchema = createInsertSchema(medicationLogs).omit({ id: true, createdAt: true });
export const insertSleepLogSchema = createInsertSchema(sleepLogs).omit({ id: true, createdAt: true });
export const insertDiaryEntrySchema = createInsertSchema(diaryEntries).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDoctorMessageSchema = createInsertSchema(doctorMessages).omit({ id: true, createdAt: true });
export const insertAiConversationSchema = createInsertSchema(aiConversations).omit({ id: true, createdAt: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertPatientProfile = z.infer<typeof insertPatientProfileSchema>;
export type PatientProfile = typeof patientProfiles.$inferSelect;
export type InsertBystanderProfile = z.infer<typeof insertBystanderProfileSchema>;
export type BystanderProfile = typeof bystanderProfiles.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;
export type InsertMedication = z.infer<typeof insertMedicationSchema>;
export type Medication = typeof medications.$inferSelect;
export type InsertMedicationLog = z.infer<typeof insertMedicationLogSchema>;
export type MedicationLog = typeof medicationLogs.$inferSelect;
export type InsertSleepLog = z.infer<typeof insertSleepLogSchema>;
export type SleepLog = typeof sleepLogs.$inferSelect;
export type InsertDiaryEntry = z.infer<typeof insertDiaryEntrySchema>;
export type DiaryEntry = typeof diaryEntries.$inferSelect;
export type InsertDoctorMessage = z.infer<typeof insertDoctorMessageSchema>;
export type DoctorMessage = typeof doctorMessages.$inferSelect;
export type InsertAiConversation = z.infer<typeof insertAiConversationSchema>;
export type AiConversation = typeof aiConversations.$inferSelect;
export type DailyAdvice = typeof dailyAdvice.$inferSelect;
