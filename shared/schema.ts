import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Departments table (dtv, hhp, ha)
export const departments = pgTable("departments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  code: text("code").notNull().unique(),
  description: text("description"),
  color: text("color").default("#3B82F6"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Team members table
export const teamMembers = pgTable("team_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  role: text("role").notNull().default("agent"),
  departmentId: varchar("department_id").references(() => departments.id),
  chatwootAgentId: integer("chatwoot_agent_id"),
  chatwootInboxId: integer("chatwoot_inbox_id"),
  isOnline: boolean("is_online").default(false),
  status: text("status").default("offline"),
  avatarUrl: text("avatar_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// WhatsApp sessions for conversation state management
export const whatsappSessions = pgTable("whatsapp_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  contactPhone: text("contact_phone").notNull(),
  contactName: text("contact_name"),
  departmentId: varchar("department_id").references(() => departments.id),
  assignedAgentId: varchar("assigned_agent_id").references(() => teamMembers.id),
  status: text("status").notNull().default("active"),
  conversationPhase: text("conversation_phase").default("greeting"),
  typebotSessionId: text("typebot_session_id"),
  chatwootConversationId: integer("chatwoot_conversation_id"),
  context: jsonb("context").default({}),
  greetingCount: integer("greeting_count").default(0),
  messageCount: integer("message_count").default(0),
  lastActivityAt: timestamp("last_activity_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages table for conversation history
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => whatsappSessions.id).notNull(),
  direction: text("direction").notNull(),
  content: text("content").notNull(),
  messageType: text("message_type").default("text"),
  status: text("status").default("sent"),
  senderType: text("sender_type").notNull(),
  senderId: varchar("sender_id"),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

// Service configurations for integrations
export const serviceConfigs = pgTable("service_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  serviceName: text("service_name").notNull().unique(),
  baseUrl: text("base_url"),
  apiKey: text("api_key"),
  webhookUrl: text("webhook_url"),
  config: jsonb("config").default({}),
  isEnabled: boolean("is_enabled").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Activity logs for audit trail
export const activityLogs = pgTable("activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: varchar("entity_id"),
  performedBy: varchar("performed_by"),
  metadata: jsonb("metadata").default({}),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const departmentsRelations = relations(departments, ({ many }) => ({
  teamMembers: many(teamMembers),
  sessions: many(whatsappSessions),
}));

export const teamMembersRelations = relations(teamMembers, ({ one, many }) => ({
  department: one(departments, {
    fields: [teamMembers.departmentId],
    references: [departments.id],
  }),
  assignedSessions: many(whatsappSessions),
}));

export const whatsappSessionsRelations = relations(whatsappSessions, ({ one, many }) => ({
  department: one(departments, {
    fields: [whatsappSessions.departmentId],
    references: [departments.id],
  }),
  assignedAgent: one(teamMembers, {
    fields: [whatsappSessions.assignedAgentId],
    references: [teamMembers.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  session: one(whatsappSessions, {
    fields: [messages.sessionId],
    references: [whatsappSessions.id],
  }),
}));

// Insert schemas
export const insertDepartmentSchema = createInsertSchema(departments).omit({
  id: true,
  createdAt: true,
});

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWhatsappSessionSchema = createInsertSchema(whatsappSessions).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertServiceConfigSchema = createInsertSchema(serviceConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({
  id: true,
  createdAt: true,
});

// Types
export type Department = typeof departments.$inferSelect;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;

export type TeamMember = typeof teamMembers.$inferSelect;
export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;

export type WhatsappSession = typeof whatsappSessions.$inferSelect;
export type InsertWhatsappSession = z.infer<typeof insertWhatsappSessionSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type ServiceConfig = typeof serviceConfigs.$inferSelect;
export type InsertServiceConfig = z.infer<typeof insertServiceConfigSchema>;

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;

// Legacy user types for compatibility
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
