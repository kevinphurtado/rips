import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, json, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const validationHistory = pgTable("validation_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileName: text("file_name").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  errorCount: integer("error_count").notNull().default(0),
  warningCount: integer("warning_count").notNull().default(0),
  validCount: integer("valid_count").notNull().default(0),
  results: json("results"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertValidationHistorySchema = createInsertSchema(validationHistory).omit({
  id: true,
  timestamp: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type ValidationHistory = typeof validationHistory.$inferSelect;
export type InsertValidationHistory = z.infer<typeof insertValidationHistorySchema>;

// RIPS Validation Types
export const ripsValidationSchema = z.object({
  numeroFactura: z.string().min(1, "Número de factura es obligatorio"),
  fechaEmision: z.string().datetime("Fecha de emisión debe ser válida"),
  valorNeto: z.number().positive("Valor neto debe ser positivo"),
  servicios: z.array(z.object({
    codigo: z.string(),
    descripcion: z.string(),
    cantidad: z.number().positive(),
    valorUnitario: z.number().positive(),
  })).min(1, "Debe incluir al menos un servicio"),
  prestador: z.object({
    codigo: z.string().min(1, "Código de prestador es obligatorio"),
    nombre: z.string().min(1, "Nombre de prestador es obligatorio"),
  }),
  usuario: z.object({
    identificacion: z.string().min(1, "Identificación del usuario es obligatoria"),
    nombre: z.string().optional(),
  }),
  diagnosticos: z.array(z.object({
    codigo: z.string(),
    descripcion: z.string(),
  })).optional(),
});

export type RipsValidationData = z.infer<typeof ripsValidationSchema>;

export interface ValidationIssue {
  line: number | string;
  message: string;
  field?: string;
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  validCount: number;
  isValid: boolean;
}
