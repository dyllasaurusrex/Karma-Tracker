import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertKarmaRecordSchema } from "@shared/schema";
import { fromError } from "zod-validation-error";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      const existing = await storage.getUserByUsername(data.username);
      if (existing) {
        return res.status(400).json({ error: "Username already taken" });
      }

      const user = await storage.createUser(data);
      req.login(user, (err) => {
        if (err) return res.status(500).json({ error: "Login failed" });
        req.session.save((saveErr) => {
          if (saveErr) return res.status(500).json({ error: "Session save failed" });
          res.json({ id: user.id, username: user.username, avatarUrl: user.avatarUrl });
        });
      });
    } catch (error: any) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      const user = await (storage as any).verifyPassword(data.username, data.password);
      
      if (!user) {
        return res.status(401).json({ error: "Invalid username or password" });
      }

      req.login(user, (err) => {
        if (err) return res.status(500).json({ error: "Login failed" });
        req.session.save((saveErr) => {
          if (saveErr) return res.status(500).json({ error: "Session save failed" });
          res.json({ id: user.id, username: user.username, avatarUrl: user.avatarUrl });
        });
      });
    } catch (error: any) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.message });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout(() => {
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const user = req.user as any;
    res.json({ id: user.id, username: user.username, avatarUrl: user.avatarUrl });
  });

  // Karma routes
  app.post("/api/karma", async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    try {
      const user = req.user as any;
      const data = insertKarmaRecordSchema.parse({ ...req.body, userId: user.id });
      const record = await storage.addKarmaRecord(data);
      res.json(record);
    } catch (error: any) {
      const validationError = fromError(error);
      res.status(400).json({ error: validationError.message });
    }
  });

  app.get("/api/karma/records", async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = req.user as any;
    const records = await storage.getUserKarmaRecords(user.id);
    res.json(records);
  });

  app.get("/api/karma/today", async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = req.user as any;
    const count = await storage.getTodayKarmaCount(user.id);
    res.json({ count });
  });

  app.get("/api/karma/total", async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = req.user as any;
    const count = await storage.getTotalKarmaCount(user.id);
    res.json({ count });
  });

  app.patch("/api/user/avatar", async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = req.user as any;
    const { avatarUrl } = req.body;
    
    if (typeof avatarUrl !== 'string') {
      return res.status(400).json({ error: "Invalid avatar URL" });
    }

    await storage.updateUserAvatar(user.id, avatarUrl);
    res.json({ success: true });
  });

  return httpServer;
}
