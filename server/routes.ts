import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertValidationHistorySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Validation history endpoints
  app.post("/api/validation-history", async (req, res) => {
    try {
      const validationData = insertValidationHistorySchema.parse(req.body);
      const result = await storage.createValidationHistory(validationData);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/validation-history", async (req, res) => {
    try {
      const history = await storage.getValidationHistory();
      res.json(history);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/validation-history", async (req, res) => {
    try {
      await storage.clearValidationHistory();
      res.json({ message: "History cleared successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // File validation endpoint (if needed for server-side validation)
  app.post("/api/validate-rips", async (req, res) => {
    try {
      const { content } = req.body;
      
      if (!content) {
        return res.status(400).json({ message: "Content is required" });
      }

      // Here you could implement server-side validation logic
      // For now, we'll keep validation on the client side
      res.json({ message: "Validation endpoint ready" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
