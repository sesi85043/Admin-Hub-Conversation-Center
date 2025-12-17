import {
  users,
  departments,
  teamMembers,
  whatsappSessions,
  messages,
  serviceConfigs,
  activityLogs,
  type User,
  type InsertUser,
  type Department,
  type InsertDepartment,
  type TeamMember,
  type InsertTeamMember,
  type WhatsappSession,
  type InsertWhatsappSession,
  type Message,
  type InsertMessage,
  type ServiceConfig,
  type InsertServiceConfig,
  type ActivityLog,
  type InsertActivityLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Departments
  getAllDepartments(): Promise<Department[]>;
  getDepartment(id: string): Promise<Department | undefined>;
  createDepartment(data: InsertDepartment): Promise<Department>;
  updateDepartment(id: string, data: Partial<InsertDepartment>): Promise<Department>;
  deleteDepartment(id: string): Promise<void>;

  // Team Members
  getAllTeamMembers(): Promise<TeamMember[]>;
  getTeamMember(id: string): Promise<TeamMember | undefined>;
  getTeamMembersByDepartment(departmentId: string): Promise<TeamMember[]>;
  createTeamMember(data: InsertTeamMember): Promise<TeamMember>;
  updateTeamMember(id: string, data: Partial<InsertTeamMember>): Promise<TeamMember>;
  deleteTeamMember(id: string): Promise<void>;

  // WhatsApp Sessions
  getAllSessions(): Promise<WhatsappSession[]>;
  getSession(id: string): Promise<WhatsappSession | undefined>;
  getSessionByPhone(phone: string): Promise<WhatsappSession | undefined>;
  getActiveSessions(): Promise<WhatsappSession[]>;
  createSession(data: InsertWhatsappSession): Promise<WhatsappSession>;
  updateSession(id: string, data: Partial<InsertWhatsappSession>): Promise<WhatsappSession>;
  expireSession(id: string): Promise<void>;

  // Messages
  getMessagesBySession(sessionId: string): Promise<Message[]>;
  createMessage(data: InsertMessage): Promise<Message>;

  // Service Configs
  getAllServices(): Promise<ServiceConfig[]>;
  getServiceByName(name: string): Promise<ServiceConfig | undefined>;
  createService(data: InsertServiceConfig): Promise<ServiceConfig>;
  updateService(id: string, data: Partial<InsertServiceConfig>): Promise<ServiceConfig>;
  deleteService(id: string): Promise<void>;

  // Activity Logs
  getAllActivityLogs(): Promise<ActivityLog[]>;
  createActivityLog(data: InsertActivityLog): Promise<ActivityLog>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // Departments
  async getAllDepartments(): Promise<Department[]> {
    return db.select().from(departments).orderBy(departments.name);
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    const [dept] = await db.select().from(departments).where(eq(departments.id, id));
    return dept || undefined;
  }

  async createDepartment(data: InsertDepartment): Promise<Department> {
    const [dept] = await db.insert(departments).values(data).returning();
    return dept;
  }

  async updateDepartment(id: string, data: Partial<InsertDepartment>): Promise<Department> {
    const [dept] = await db
      .update(departments)
      .set(data)
      .where(eq(departments.id, id))
      .returning();
    return dept;
  }

  async deleteDepartment(id: string): Promise<void> {
    await db.delete(departments).where(eq(departments.id, id));
  }

  // Team Members
  async getAllTeamMembers(): Promise<TeamMember[]> {
    return db.select().from(teamMembers).orderBy(teamMembers.firstName);
  }

  async getTeamMember(id: string): Promise<TeamMember | undefined> {
    const [member] = await db.select().from(teamMembers).where(eq(teamMembers.id, id));
    return member || undefined;
  }

  async getTeamMembersByDepartment(departmentId: string): Promise<TeamMember[]> {
    return db
      .select()
      .from(teamMembers)
      .where(eq(teamMembers.departmentId, departmentId))
      .orderBy(teamMembers.firstName);
  }

  async createTeamMember(data: InsertTeamMember): Promise<TeamMember> {
    const [member] = await db.insert(teamMembers).values(data).returning();
    return member;
  }

  async updateTeamMember(id: string, data: Partial<InsertTeamMember>): Promise<TeamMember> {
    const [member] = await db
      .update(teamMembers)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(teamMembers.id, id))
      .returning();
    return member;
  }

  async deleteTeamMember(id: string): Promise<void> {
    await db.delete(teamMembers).where(eq(teamMembers.id, id));
  }

  // WhatsApp Sessions
  async getAllSessions(): Promise<WhatsappSession[]> {
    return db
      .select()
      .from(whatsappSessions)
      .orderBy(desc(whatsappSessions.lastActivityAt));
  }

  async getSession(id: string): Promise<WhatsappSession | undefined> {
    const [session] = await db
      .select()
      .from(whatsappSessions)
      .where(eq(whatsappSessions.id, id));
    return session || undefined;
  }

  async getSessionByPhone(phone: string): Promise<WhatsappSession | undefined> {
    const [session] = await db
      .select()
      .from(whatsappSessions)
      .where(
        and(
          eq(whatsappSessions.contactPhone, phone),
          eq(whatsappSessions.status, "active")
        )
      );
    return session || undefined;
  }

  async getActiveSessions(): Promise<WhatsappSession[]> {
    return db
      .select()
      .from(whatsappSessions)
      .where(eq(whatsappSessions.status, "active"))
      .orderBy(desc(whatsappSessions.lastActivityAt));
  }

  async createSession(data: InsertWhatsappSession): Promise<WhatsappSession> {
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 30);

    const [session] = await db
      .insert(whatsappSessions)
      .values({ ...data, expiresAt })
      .returning();
    return session;
  }

  async updateSession(id: string, data: Partial<InsertWhatsappSession>): Promise<WhatsappSession> {
    const [session] = await db
      .update(whatsappSessions)
      .set({ ...data, lastActivityAt: new Date() })
      .where(eq(whatsappSessions.id, id))
      .returning();
    return session;
  }

  async expireSession(id: string): Promise<void> {
    await db
      .update(whatsappSessions)
      .set({ status: "expired" })
      .where(eq(whatsappSessions.id, id));
  }

  // Messages
  async getMessagesBySession(sessionId: string): Promise<Message[]> {
    return db
      .select()
      .from(messages)
      .where(eq(messages.sessionId, sessionId))
      .orderBy(messages.createdAt);
  }

  async createMessage(data: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(data).returning();

    // Update session message count
    await db
      .update(whatsappSessions)
      .set({
        messageCount: db.$count(messages, eq(messages.sessionId, data.sessionId)),
        lastActivityAt: new Date(),
      })
      .where(eq(whatsappSessions.id, data.sessionId));

    return message;
  }

  // Service Configs
  async getAllServices(): Promise<ServiceConfig[]> {
    return db.select().from(serviceConfigs).orderBy(serviceConfigs.serviceName);
  }

  async getServiceByName(name: string): Promise<ServiceConfig | undefined> {
    const [service] = await db
      .select()
      .from(serviceConfigs)
      .where(eq(serviceConfigs.serviceName, name));
    return service || undefined;
  }

  async createService(data: InsertServiceConfig): Promise<ServiceConfig> {
    const [service] = await db.insert(serviceConfigs).values(data).returning();
    return service;
  }

  async updateService(id: string, data: Partial<InsertServiceConfig>): Promise<ServiceConfig> {
    const [service] = await db
      .update(serviceConfigs)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(serviceConfigs.id, id))
      .returning();
    return service;
  }

  async deleteService(id: string): Promise<void> {
    await db.delete(serviceConfigs).where(eq(serviceConfigs.id, id));
  }

  // Activity Logs
  async getAllActivityLogs(): Promise<ActivityLog[]> {
    return db
      .select()
      .from(activityLogs)
      .orderBy(desc(activityLogs.createdAt))
      .limit(100);
  }

  async createActivityLog(data: InsertActivityLog): Promise<ActivityLog> {
    const [log] = await db.insert(activityLogs).values(data).returning();
    return log;
  }
}

export const storage = new DatabaseStorage();
