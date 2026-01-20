
import { pgTable, text, serial, numeric, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  date: timestamp("date").defaultNow().notNull(),
  
  // Transaction Reference
  quantityIn: integer("quantity_in").default(0),
  quantityOut: integer("quantity_out").default(0),
  
  // Item Description
  description: text("description").notNull(),
  
  // Puhunan (Cost)
  costPerUnit: numeric("cost_per_unit").default("0"), // Puhunan Per Sack
  totalCost: numeric("total_cost").default("0"),      // Total Puhunan
  
  // Benta (Sales)
  pricePerUnit: numeric("price_per_unit").default("0"), // Benta Per Sack
  totalPrice: numeric("total_price").default("0"),      // Total Benta
  
  // Profit
  totalProfit: numeric("total_profit").default("0"),    // Total Tubo
  
  // Tubo Distribution
  shareBea: numeric("share_bea").default("0"),
  shareSteven: numeric("share_steven").default("0"),
  sharePM: numeric("share_pm").default("0"),
  
  // Disbursement Status
  disbursedBea: boolean("disbursed_bea").default(false),
  disbursedSteven: boolean("disbursed_steven").default(false),
  disbursedPM: boolean("disbursed_pm").default(false),
  
  // Disbursement Metadata
  disbursementMethodBea: text("disbursement_method_bea"),
  disbursementMethodSteven: text("disbursement_method_steven"),
  disbursementMethodPM: text("disbursement_method_pm"),
  disbursementAtBea: timestamp("disbursement_at_bea"),
  disbursementAtSteven: timestamp("disbursement_at_steven"),
  disbursementAtPM: timestamp("disbursement_at_pm"),
  
  remarks: text("remarks"),
});

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  key: text("key").unique().notNull(), // e.g., 'initial_budget'
  value: text("value").notNull(),
});

import { integer } from "drizzle-orm/pg-core";

// === BASE SCHEMAS ===
export const riceTypes = ["5kg", "10kg", "25kg", "50kg"] as const;

export const insertTransactionSchema = createInsertSchema(transactions, {
  date: z.coerce.date(),
  description: z.enum(riceTypes),
}).omit({ id: true });

export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = z.infer<typeof insertSettingsSchema>;

export type TransactionWithBalance = Transaction & {
  balance: number;
};

export type CreateTransactionRequest = InsertTransaction;
export type UpdateTransactionRequest = Partial<InsertTransaction>;

export type TransactionResponse = Transaction;
export type SettingsResponse = Setting;

export interface DashboardStats {
  totalBudget: number;       // Puhunan
  cashOnHand: number;        // Remaining Budget + Profit
  totalProfit: number;
  currentInventory: number;
}
