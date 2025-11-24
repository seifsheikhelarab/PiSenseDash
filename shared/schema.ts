import { sql } from "drizzle-orm";
import { pgTable, real, timestamp, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Database schema for sensor readings
export const sensorReadings = pgTable("sensor_readings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  speed: real("speed").notNull(),
  distance: real("distance").notNull(),
  latitude: real("latitude").notNull().default(0),
  longitude: real("longitude").notNull().default(0),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertSensorReadingSchema = createInsertSchema(sensorReadings).omit({
  id: true,
});

export type SensorReading = typeof sensorReadings.$inferSelect;
export type InsertSensorReading = z.infer<typeof insertSensorReadingSchema>;

// Database schema for alert configurations
export const alertConfigs = pgTable("alert_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  metric: varchar("metric").notNull(), // 'speed' or 'distance'
  threshold: real("threshold").notNull(),
  condition: varchar("condition").notNull(), // 'above' or 'below'
  enabled: integer("enabled").notNull().default(1), // SQLite-style boolean
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAlertConfigSchema = createInsertSchema(alertConfigs).omit({
  id: true,
  createdAt: true,
});

export type AlertConfig = typeof alertConfigs.$inferSelect;
export type InsertAlertConfig = z.infer<typeof insertAlertConfigSchema>;

// WebSocket sensor data schema (real-time messages)
export const sensorDataSchema = z.object({
  speed: z.number().min(0).max(200),
  distance: z.number().min(0),
  latitude: z.number(),
  longitude: z.number(),
  timestamp: z.number(),
});

export type SensorData = z.infer<typeof sensorDataSchema>;

// WebSocket message types
export const wsMessageSchema = z.object({
  type: z.enum(["sensor_data", "connection_status"]),
  data: z.any(),
});

export type WSMessage = z.infer<typeof wsMessageSchema>;
