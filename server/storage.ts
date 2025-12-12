import { type User, type InsertUser, type KarmaRecord, type InsertKarmaRecord, users, karmaRecords } from "@shared/schema";
import { db } from "../drizzle";
import { eq, and, gte, desc } from "drizzle-orm";
import bcrypt from "bcryptjs";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserAvatar(userId: string, avatarUrl: string): Promise<void>;
  addKarmaRecord(record: InsertKarmaRecord): Promise<KarmaRecord>;
  getUserKarmaRecords(userId: string): Promise<KarmaRecord[]>;
  getTodayKarmaCount(userId: string): Promise<number>;
  getTotalKarmaCount(userId: string): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const passwordHash = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db.insert(users).values({
      username: insertUser.username,
      password: passwordHash,
    }).returning();
    return user;
  }

  async updateUserAvatar(userId: string, avatarUrl: string): Promise<void> {
    await db.update(users).set({ avatarUrl }).where(eq(users.id, userId));
  }

  async addKarmaRecord(record: InsertKarmaRecord): Promise<KarmaRecord> {
    const [karmaRecord] = await db.insert(karmaRecords).values(record).returning();
    return karmaRecord;
  }

  async getUserKarmaRecords(userId: string): Promise<KarmaRecord[]> {
    return db.select().from(karmaRecords).where(eq(karmaRecords.userId, userId)).orderBy(desc(karmaRecords.timestamp));
  }

  async getTodayKarmaCount(userId: string): Promise<number> {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const records = await db.select().from(karmaRecords).where(
      and(
        eq(karmaRecords.userId, userId),
        gte(karmaRecords.timestamp, startOfDay)
      )
    );
    
    return records.reduce((sum: number, r: KarmaRecord) => sum + r.value, 0);
  }

  async getTotalKarmaCount(userId: string): Promise<number> {
    const records = await db.select().from(karmaRecords).where(eq(karmaRecords.userId, userId));
    return records.reduce((sum: number, r: KarmaRecord) => sum + r.value, 0);
  }

  async verifyPassword(username: string, password: string): Promise<User | null> {
    const user = await this.getUserByUsername(username);
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.password);
    return isValid ? user : null;
  }
}

export const storage = new DatabaseStorage();
