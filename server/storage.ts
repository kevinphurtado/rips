import { type User, type InsertUser, type ValidationHistory, type InsertValidationHistory } from "@shared/schema";
import { randomUUID } from "crypto";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createValidationHistory(item: InsertValidationHistory): Promise<ValidationHistory>;
  getValidationHistory(): Promise<ValidationHistory[]>;
  clearValidationHistory(): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private validationHistory: Map<string, ValidationHistory>;

  constructor() {
    this.users = new Map();
    this.validationHistory = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createValidationHistory(item: InsertValidationHistory): Promise<ValidationHistory> {
    const id = randomUUID();
    const validationHistory: ValidationHistory = {
      id,
      fileName: item.fileName,
      timestamp: new Date(),
      errorCount: item.errorCount || 0,
      warningCount: item.warningCount || 0,
      validCount: item.validCount || 0,
      results: item.results || null,
    };
    this.validationHistory.set(id, validationHistory);
    return validationHistory;
  }

  async getValidationHistory(): Promise<ValidationHistory[]> {
    return Array.from(this.validationHistory.values()).sort(
      (a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0)
    );
  }

  async clearValidationHistory(): Promise<void> {
    this.validationHistory.clear();
  }
}

export const storage = new MemStorage();
