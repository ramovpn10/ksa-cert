import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, date, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Amanaat (Trusts/Authorities) table
 */
export const amanaat = mysqlTable("amanaat", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }).unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Amanah = typeof amanaat.$inferSelect;
export type InsertAmanah = typeof amanaat.$inferInsert;

/**
 * Municipalities (Baladiyat) table
 */
export const municipalities = mysqlTable("municipalities", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  amanahId: int("amanahId").notNull(),
  code: varchar("code", { length: 50 }).unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Municipality = typeof municipalities.$inferSelect;
export type InsertMunicipality = typeof municipalities.$inferInsert;

/**
 * Health Certificates table
 * Supports 4 types of certificates
 */
export const certificates = mysqlTable("certificates", {
  id: int("id").autoincrement().primaryKey(),
  
  // Certificate metadata
  certificateNumber: varchar("certificateNumber", { length: 50 }).notNull().unique(),
  annualCertificateNumber: varchar("annualCertificateNumber", { length: 50 }).notNull(),
  certificateType: mysqlEnum("certificateType", [
    "health_inspection",
    "food_safety",
    "occupational_health",
    "disease_control"
  ]).notNull(),
  status: mysqlEnum("status", ["active", "expired", "inactive"]).default("active").notNull(),
  
  // Personal information
  fullName: varchar("fullName", { length: 255 }).notNull(),
  idNumber: varchar("idNumber", { length: 50 }).notNull(),
  nationality: varchar("nationality", { length: 100 }),
  gender: mysqlEnum("gender", ["male", "female"]).notNull(),
  
  // Professional information
  profession: varchar("profession", { length: 255 }).notNull(),
  licenseNumber: varchar("licenseNumber", { length: 50 }).notNull(),
  facilityName: varchar("facilityName", { length: 255 }).notNull(),
  facilityNumber: varchar("facilityNumber", { length: 50 }).notNull(),
  
  // Administrative information
  amanahId: int("amanahId").notNull(),
  municipalityId: int("municipalityId").notNull(),
  
  // Dates (Gregorian)
  issueDate: date("issueDate").notNull(),
  expiryDate: date("expiryDate").notNull(),
  
  // Dates (Hijri) - stored as strings
  issueDateHijri: varchar("issueDateHijri", { length: 50 }),
  expiryDateHijri: varchar("expiryDateHijri", { length: 50 }),
  
  // Educational program information
  educationalProgramType: varchar("educationalProgramType", { length: 255 }),
  educationalProgramDate: date("educationalProgramDate"),
  
  // Photo information
  photoUrl: text("photoUrl"),
  photoKey: varchar("photoKey", { length: 255 }),
  
  // QR code information
  qrCode: text("qrCode"),
  qrCodeUrl: text("qrCodeUrl"),
  
  // Audit information
  createdBy: int("createdBy").notNull(),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Certificate = typeof certificates.$inferSelect;
export type InsertCertificate = typeof certificates.$inferInsert;

/**
 * Certificate type definitions
 */
export const CERTIFICATE_TYPES = {
  health_inspection: "فحص صحي",
  food_safety: "سلامة غذائية",
  occupational_health: "صحة مهنية",
  disease_control: "مكافحة الأمراض",
} as const;

export const CERTIFICATE_STATUS = {
  active: "نشطة",
  expired: "منتهية",
  inactive: "غير نشطة",
} as const;

export const GENDERS = {
  male: "ذكر",
  female: "أنثى",
} as const;
