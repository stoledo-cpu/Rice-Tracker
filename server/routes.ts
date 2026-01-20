
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Transactions Routes
  app.get(api.transactions.list.path, async (req, res) => {
    const transactions = await storage.getTransactions();
    res.json(transactions);
  });

  app.post(api.transactions.create.path, async (req, res) => {
    try {
      const input = api.transactions.create.input.parse(req.body);
      const transaction = await storage.createTransaction(input);
      res.status(201).json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.transactions.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.transactions.update.input.parse(req.body);
      const transaction = await storage.updateTransaction(id, input);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.transactions.delete.path, async (req, res) => {
    const id = Number(req.params.id);
    const existing = await storage.getTransaction(id);
    if (!existing) {
      return res.status(404).json({ message: "Transaction not found" });
    }
    await storage.deleteTransaction(id);
    res.status(204).send();
  });

  // Settings Routes
  app.get(api.settings.get.path, async (req, res) => {
    const setting = await storage.getSetting(req.params.key);
    if (!setting) {
      return res.status(404).json({ message: "Setting not found" });
    }
    res.json(setting);
  });

  app.post(api.settings.set.path, async (req, res) => {
    try {
      const input = api.settings.set.input.parse(req.body);
      const setting = await storage.setSetting(input.key, input.value);
      res.json(setting);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Initial Seed Data if empty
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const transactions = await storage.getTransactions();
  if (transactions.length === 0) {
    // Set initial budget
    await storage.setSetting("initial_budget", "129200");

    // Add sample purchase
    await storage.createTransaction({
      date: new Date(),
      quantityIn: 10,
      description: "25kg Rice",
      costPerUnit: "850",
      totalCost: "8500",
      pricePerUnit: "0",
      totalPrice: "0",
      totalProfit: "0",
      remarks: "Initial Stock",
    });

    // Add sample sale
    await storage.createTransaction({
      date: new Date(),
      quantityOut: 10,
      description: "25kg Rice",
      costPerUnit: "850",
      totalCost: "0",
      pricePerUnit: "1200",
      totalPrice: "12000",
      totalProfit: "3500",
      shareBea: "0",
      shareSteven: "0",
      sharePM: "0",
      remarks: "Sold to regular customer",
    });
  }
}
