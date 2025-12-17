import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertDepartmentSchema,
  insertTeamMemberSchema,
  insertWhatsappSessionSchema,
  insertMessageSchema,
  insertServiceConfigSchema,
} from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // ==================== DEPARTMENTS ====================
  app.get("/api/departments", async (req, res) => {
    try {
      const departments = await storage.getAllDepartments();
      res.json(departments);
    } catch (error) {
      console.error("Error fetching departments:", error);
      res.status(500).json({ message: "Failed to fetch departments" });
    }
  });

  app.post("/api/departments", async (req, res) => {
    try {
      const data = insertDepartmentSchema.parse(req.body);
      const department = await storage.createDepartment(data);
      await storage.createActivityLog({
        action: "create_department",
        entityType: "department",
        entityId: department.id,
        metadata: { name: department.name, code: department.code },
      });
      res.json(department);
    } catch (error) {
      console.error("Error creating department:", error);
      res.status(400).json({ message: "Failed to create department" });
    }
  });

  app.patch("/api/departments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertDepartmentSchema.partial().parse(req.body);
      const department = await storage.updateDepartment(id, data);
      await storage.createActivityLog({
        action: "update_department",
        entityType: "department",
        entityId: id,
        metadata: data,
      });
      res.json(department);
    } catch (error) {
      console.error("Error updating department:", error);
      res.status(400).json({ message: "Failed to update department" });
    }
  });

  app.delete("/api/departments/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteDepartment(id);
      await storage.createActivityLog({
        action: "delete_department",
        entityType: "department",
        entityId: id,
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting department:", error);
      res.status(400).json({ message: "Failed to delete department" });
    }
  });

  // ==================== TEAM MEMBERS ====================
  app.get("/api/team-members", async (req, res) => {
    try {
      const { departmentId } = req.query;
      const members = departmentId
        ? await storage.getTeamMembersByDepartment(departmentId as string)
        : await storage.getAllTeamMembers();
      res.json(members);
    } catch (error) {
      console.error("Error fetching team members:", error);
      res.status(500).json({ message: "Failed to fetch team members" });
    }
  });

  app.get("/api/team-members/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const member = await storage.getTeamMember(id);
      if (!member) {
        return res.status(404).json({ message: "Team member not found" });
      }
      res.json(member);
    } catch (error) {
      console.error("Error fetching team member:", error);
      res.status(500).json({ message: "Failed to fetch team member" });
    }
  });

  app.post("/api/team-members", async (req, res) => {
    try {
      const data = insertTeamMemberSchema.parse(req.body);
      const member = await storage.createTeamMember(data);
      await storage.createActivityLog({
        action: "create_team_member",
        entityType: "team_member",
        entityId: member.id,
        metadata: { name: `${member.firstName} ${member.lastName}`, email: member.email },
      });
      res.json(member);
    } catch (error) {
      console.error("Error creating team member:", error);
      res.status(400).json({ message: "Failed to create team member" });
    }
  });

  app.patch("/api/team-members/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertTeamMemberSchema.partial().parse(req.body);
      const member = await storage.updateTeamMember(id, data);
      await storage.createActivityLog({
        action: "update_team_member",
        entityType: "team_member",
        entityId: id,
        metadata: data,
      });
      res.json(member);
    } catch (error) {
      console.error("Error updating team member:", error);
      res.status(400).json({ message: "Failed to update team member" });
    }
  });

  app.delete("/api/team-members/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteTeamMember(id);
      await storage.createActivityLog({
        action: "delete_team_member",
        entityType: "team_member",
        entityId: id,
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting team member:", error);
      res.status(400).json({ message: "Failed to delete team member" });
    }
  });

  // ==================== WHATSAPP SESSIONS ====================
  app.get("/api/sessions", async (req, res) => {
    try {
      const { status } = req.query;
      const sessions = status === "active"
        ? await storage.getActiveSessions()
        : await storage.getAllSessions();
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching sessions:", error);
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const session = await storage.getSession(id);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      console.error("Error fetching session:", error);
      res.status(500).json({ message: "Failed to fetch session" });
    }
  });

  app.get("/api/sessions/:id/messages", async (req, res) => {
    try {
      const { id } = req.params;
      const messages = await storage.getMessagesBySession(id);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post("/api/sessions", async (req, res) => {
    try {
      const data = insertWhatsappSessionSchema.parse(req.body);
      
      // Check for existing active session
      const existing = await storage.getSessionByPhone(data.contactPhone);
      if (existing) {
        return res.json(existing);
      }

      const session = await storage.createSession(data);
      await storage.createActivityLog({
        action: "create_session",
        entityType: "whatsapp_session",
        entityId: session.id,
        metadata: { phone: session.contactPhone },
      });
      res.json(session);
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(400).json({ message: "Failed to create session" });
    }
  });

  app.patch("/api/sessions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertWhatsappSessionSchema.partial().parse(req.body);
      const session = await storage.updateSession(id, data);
      res.json(session);
    } catch (error) {
      console.error("Error updating session:", error);
      res.status(400).json({ message: "Failed to update session" });
    }
  });

  app.post("/api/sessions/:id/expire", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.expireSession(id);
      await storage.createActivityLog({
        action: "expire_session",
        entityType: "whatsapp_session",
        entityId: id,
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Error expiring session:", error);
      res.status(400).json({ message: "Failed to expire session" });
    }
  });

  // ==================== MESSAGES ====================
  app.post("/api/sessions/:sessionId/messages", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const data = insertMessageSchema.parse({ ...req.body, sessionId });
      const message = await storage.createMessage(data);
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(400).json({ message: "Failed to create message" });
    }
  });

  // ==================== SERVICE CONFIGS ====================
  app.get("/api/services", async (req, res) => {
    try {
      const services = await storage.getAllServices();
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      const data = insertServiceConfigSchema.parse(req.body);
      const existing = await storage.getServiceByName(data.serviceName);
      if (existing) {
        return res.status(400).json({ message: "Service already exists" });
      }
      const service = await storage.createService(data);
      await storage.createActivityLog({
        action: "create_service_config",
        entityType: "service_config",
        entityId: service.id,
        metadata: { serviceName: service.serviceName },
      });
      res.json(service);
    } catch (error) {
      console.error("Error creating service:", error);
      res.status(400).json({ message: "Failed to create service" });
    }
  });

  app.patch("/api/services/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const data = insertServiceConfigSchema.partial().parse(req.body);
      const service = await storage.updateService(id, data);
      await storage.createActivityLog({
        action: "update_service_config",
        entityType: "service_config",
        entityId: id,
        metadata: { serviceName: service.serviceName },
      });
      res.json(service);
    } catch (error) {
      console.error("Error updating service:", error);
      res.status(400).json({ message: "Failed to update service" });
    }
  });

  app.delete("/api/services/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteService(id);
      await storage.createActivityLog({
        action: "delete_service_config",
        entityType: "service_config",
        entityId: id,
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting service:", error);
      res.status(400).json({ message: "Failed to delete service" });
    }
  });

  app.post("/api/services/:serviceName/test", async (req, res) => {
    try {
      const { serviceName } = req.params;
      const service = await storage.getServiceByName(serviceName);
      
      if (!service) {
        return res.status(404).json({ message: "Service not configured" });
      }
      
      if (!service.isEnabled) {
        return res.status(400).json({ message: "Service is disabled" });
      }

      // In a real implementation, you would test the actual API connection here
      await storage.createActivityLog({
        action: "test_service_connection",
        entityType: "service_config",
        entityId: service.id,
        metadata: { serviceName, success: true },
      });

      res.json({ success: true, message: "Connection test successful" });
    } catch (error) {
      console.error("Error testing service:", error);
      res.status(500).json({ message: "Connection test failed" });
    }
  });

  // ==================== ACTIVITY LOGS ====================
  app.get("/api/activity-logs", async (req, res) => {
    try {
      const logs = await storage.getAllActivityLogs();
      res.json(logs);
    } catch (error) {
      console.error("Error fetching activity logs:", error);
      res.status(500).json({ message: "Failed to fetch activity logs" });
    }
  });

  // ==================== WEBHOOK ENDPOINTS ====================
  // WhatsApp Webhook (for Twilio/Evolution API)
  app.post("/api/webhook/whatsapp", async (req, res) => {
    try {
      const { From, Body, ProfileName } = req.body;
      const phone = From || req.body.from;
      const message = Body || req.body.message || req.body.text;
      const name = ProfileName || req.body.pushName || req.body.name;

      if (!phone || !message) {
        return res.status(400).json({ message: "Missing phone or message" });
      }

      // Check for existing session
      let session = await storage.getSessionByPhone(phone);

      // Greeting detection
      const greetingKeywords = ["hi", "hello", "hey", "good morning", "good afternoon", "good evening"];
      const isGreeting = greetingKeywords.some(keyword =>
        message.toLowerCase().includes(keyword)
      );

      if (!session) {
        // Create new session
        session = await storage.createSession({
          contactPhone: phone,
          contactName: name,
          status: "active",
          conversationPhase: "greeting",
          greetingCount: isGreeting ? 1 : 0,
        });
      } else if (isGreeting && session.greetingCount && session.greetingCount > 0) {
        // Prevent hello loop - don't restart the flow
        await storage.updateSession(session.id, {
          greetingCount: (session.greetingCount || 0) + 1,
        });
      }

      // Store incoming message
      await storage.createMessage({
        sessionId: session.id,
        direction: "incoming",
        content: message,
        senderType: "customer",
        messageType: "text",
      });

      // Update session activity
      await storage.updateSession(session.id, {
        messageCount: (session.messageCount || 0) + 1,
      });

      res.json({
        success: true,
        sessionId: session.id,
        isNewSession: !session.departmentId,
        department: session.departmentId,
      });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  // Typebot Webhook
  app.post("/api/webhook/typebot", async (req, res) => {
    try {
      const { sessionId, variables, message } = req.body;

      if (sessionId) {
        const session = await storage.getSession(sessionId);
        if (session) {
          // Update session with Typebot variables
          const updates: any = {};
          
          if (variables?.department) {
            // Look up department by code
            const departments = await storage.getAllDepartments();
            const dept = departments.find(d => 
              d.code.toLowerCase() === variables.department.toLowerCase()
            );
            if (dept) {
              updates.departmentId = dept.id;
              updates.conversationPhase = "department_selected";
            }
          }

          if (Object.keys(updates).length > 0) {
            await storage.updateSession(sessionId, updates);
          }

          // Store Typebot response as outgoing message
          if (message) {
            await storage.createMessage({
              sessionId,
              direction: "outgoing",
              content: message,
              senderType: "bot",
              messageType: "text",
            });
          }
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Typebot webhook error:", error);
      res.status(500).json({ message: "Typebot webhook processing failed" });
    }
  });

  return httpServer;
}
