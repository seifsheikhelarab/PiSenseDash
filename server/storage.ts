import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
const { Pool } = pg;

import {
  sensorReadings,
  alertConfigs,
  type SensorReading,
  type InsertSensorReading,
  type AlertConfig,
  type InsertAlertConfig
} from "@shared/schema";
import { desc, and, gte, lte, eq } from "drizzle-orm";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

export interface IStorage {
  // Sensor readings
  logSensorReading(reading: InsertSensorReading): Promise<SensorReading>;
  getSensorReadings(startTime?: Date, endTime?: Date, limit?: number): Promise<SensorReading[]>;

  // Alert configurations
  getAlertConfigs(): Promise<AlertConfig[]>;
  createAlertConfig(config: InsertAlertConfig): Promise<AlertConfig>;
  updateAlertConfig(id: string, updates: Partial<InsertAlertConfig>): Promise<AlertConfig | undefined>;
  deleteAlertConfig(id: string): Promise<void>;
}

export class DbStorage implements IStorage {
  async logSensorReading(reading: InsertSensorReading): Promise<SensorReading> {
    const [result] = await db.insert(sensorReadings).values(reading).returning();
    return result;
  }

  async getSensorReadings(
    startTime?: Date,
    endTime?: Date,
    limit: number = 1000
  ): Promise<SensorReading[]> {
    const conditions = [];

    if (startTime) {
      conditions.push(gte(sensorReadings.timestamp, startTime));
    }
    if (endTime) {
      conditions.push(lte(sensorReadings.timestamp, endTime));
    }

    const query = db
      .select()
      .from(sensorReadings)
      .orderBy(desc(sensorReadings.timestamp))
      .limit(limit);

    if (conditions.length > 0) {
      return query.where(and(...conditions));
    }

    return query;
  }

  async getAlertConfigs(): Promise<AlertConfig[]> {
    return db.select().from(alertConfigs);
  }

  async createAlertConfig(config: InsertAlertConfig): Promise<AlertConfig> {
    const [result] = await db.insert(alertConfigs).values(config).returning();
    return result;
  }

  async updateAlertConfig(
    id: string,
    updates: Partial<InsertAlertConfig>
  ): Promise<AlertConfig | undefined> {
    const [result] = await db
      .update(alertConfigs)
      .set(updates)
      .where(eq(alertConfigs.id, id))
      .returning();
    return result;
  }

  async deleteAlertConfig(id: string): Promise<void> {
    await db.delete(alertConfigs).where(eq(alertConfigs.id, id));
  }
}

export const storage = new DbStorage();
