import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export enum ComponentType {
  CPU = 'cpu',
  GPU = 'gpu',
  MOTHERBOARD = 'motherboard',
  RAM = 'ram',
  STORAGE = 'storage',
  PSU = 'psu',
  CASE = 'case',
  COOLER = 'cooler'
}

export const components = pgTable("components", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  brand: text("brand").notNull(),
  model: text("model").notNull(),
  type: text("type").notNull().$type<ComponentType>(),
  minPrice: integer("min_price").notNull(),
  maxPrice: integer("max_price").notNull(),
  availability: boolean("availability").notNull().default(true),
  specifications: jsonb("specifications").notNull().default({}),
  lastUpdated: timestamp("last_updated").notNull().defaultNow(),
});

export const builds = pgTable("builds", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  components: jsonb("components").notNull().default({}),
  totalPrice: integer("total_price").notNull().default(0),
  totalPower: integer("total_power").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertComponentSchema = createInsertSchema(components).omit({
  id: true,
  lastUpdated: true,
});

export const insertBuildSchema = createInsertSchema(builds).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type Component = typeof components.$inferSelect;
export type InsertComponent = z.infer<typeof insertComponentSchema>;
export type Build = typeof builds.$inferSelect;
export type InsertBuild = z.infer<typeof insertBuildSchema>;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
