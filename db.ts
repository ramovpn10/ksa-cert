import { eq, and, like, desc, asc, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, amanaat, municipalities, certificates, Amanah, Municipality, Certificate } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ Amanaat (Trusts) Queries ============

export async function getAllAmanaat() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(amanaat).orderBy(asc(amanaat.name));
}

export async function getAmanahById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(amanaat).where(eq(amanaat.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createAmanah(data: Omit<Amanah, 'id' | 'createdAt' | 'updatedAt'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(amanaat).values(data);
  return result;
}

export async function updateAmanah(id: number, data: Partial<Omit<Amanah, 'id' | 'createdAt' | 'updatedAt'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(amanaat).set(data).where(eq(amanaat.id, id));
}

export async function deleteAmanah(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(amanaat).where(eq(amanaat.id, id));
}

// ============ Municipalities Queries ============

export async function getMunicipalitiesByAmanah(amanahId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(municipalities).where(eq(municipalities.amanahId, amanahId)).orderBy(asc(municipalities.name));
}

export async function getAllMunicipalities() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(municipalities).orderBy(asc(municipalities.name));
}

export async function getMunicipalityById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(municipalities).where(eq(municipalities.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createMunicipality(data: Omit<Municipality, 'id' | 'createdAt' | 'updatedAt'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(municipalities).values(data);
}

export async function updateMunicipality(id: number, data: Partial<Omit<Municipality, 'id' | 'createdAt' | 'updatedAt'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(municipalities).set(data).where(eq(municipalities.id, id));
}

export async function deleteMunicipality(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(municipalities).where(eq(municipalities.id, id));
}

// ============ Certificates Queries ============

export interface CertificateFilters {
  search?: string;
  amanahId?: number;
  municipalityId?: number;
  gender?: string;
  profession?: string;
  nationality?: string;
  status?: string;
  startDate?: Date;
  endDate?: Date;
  certificateType?: string;
  sortBy?: 'name' | 'issueDate' | 'idNumber' | 'certificateNumber';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export async function searchCertificates(filters: CertificateFilters) {
  const db = await getDb();
  if (!db) return { data: [], total: 0 };

  const conditions: any[] = [];

  if (filters.search) {
    conditions.push(
      like(certificates.fullName, `%${filters.search}%`)
    );
  }

  if (filters.amanahId) {
    conditions.push(eq(certificates.amanahId, filters.amanahId));
  }

  if (filters.municipalityId) {
    conditions.push(eq(certificates.municipalityId, filters.municipalityId));
  }

  if (filters.gender) {
    conditions.push(eq(certificates.gender, filters.gender as any));
  }

  if (filters.profession) {
    conditions.push(eq(certificates.profession, filters.profession));
  }

  if (filters.nationality) {
    conditions.push(eq(certificates.nationality, filters.nationality));
  }

  if (filters.status) {
    conditions.push(eq(certificates.status, filters.status as any));
  }

  if (filters.certificateType) {
    conditions.push(eq(certificates.certificateType, filters.certificateType as any));
  }

  if (filters.startDate) {
    conditions.push(gte(certificates.issueDate, filters.startDate));
  }

  if (filters.endDate) {
    conditions.push(lte(certificates.issueDate, filters.endDate));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  // Get total count
  const countResult = await db.select({ count: certificates.id }).from(certificates).where(whereClause);
  const total = countResult.length;

  // Determine sort column
  let sortColumn: any = certificates.issueDate;
  if (filters.sortBy === 'name') sortColumn = certificates.fullName;
  else if (filters.sortBy === 'idNumber') sortColumn = certificates.idNumber;
  else if (filters.sortBy === 'certificateNumber') sortColumn = certificates.certificateNumber;

  const sortFn = filters.sortOrder === 'asc' ? asc : desc;

  const data = await db
    .select()
    .from(certificates)
    .where(whereClause)
    .orderBy(sortFn(sortColumn))
    .limit(filters.limit || 20)
    .offset(filters.offset || 0);

  return { data, total };
}

export async function getCertificateById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(certificates).where(eq(certificates.id, id)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getCertificateByNumber(certificateNumber: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(certificates).where(eq(certificates.certificateNumber, certificateNumber)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createCertificate(data: Omit<Certificate, 'id' | 'createdAt' | 'updatedAt'>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(certificates).values(data);
  return result;
}

export async function updateCertificate(id: number, data: Partial<Omit<Certificate, 'id' | 'createdAt' | 'updatedAt'>>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(certificates).set(data).where(eq(certificates.id, id));
}

export async function deleteCertificate(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(certificates).where(eq(certificates.id, id));
}
