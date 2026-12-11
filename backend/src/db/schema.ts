import {
  date,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const foods = pgTable("foods", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  servingSize: text("serving_size").notNull(),
  calories: numeric("calories", {
    precision: 8,
    scale: 2,
    mode: "number",
  }).notNull(),
  protein: numeric("protein", {
    precision: 8,
    scale: 2,
    mode: "number",
  })
    .notNull()
    .default(0),
  carbohydrates: numeric("carbohydrates", {
    precision: 8,
    scale: 2,
    mode: "number",
  })
    .notNull()
    .default(0),
  fat: numeric("fat", {
    precision: 8,
    scale: 2,
    mode: "number",
  })
    .notNull()
    .default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const foodLogs = pgTable("food_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  foodId: uuid("food_id")
    .notNull()
    .references(() => foods.id, { onDelete: "cascade" }),
  quantity: numeric("quantity", {
    precision: 8,
    scale: 2,
    mode: "number",
  })
    .notNull()
    .default(1),
  loggedDate: date("logged_date").defaultNow().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type Food = typeof foods.$inferSelect;
export type NewFood = typeof foods.$inferInsert;

export type FoodLog = typeof foodLogs.$inferSelect;
export type NewFoodLog = typeof foodLogs.$inferInsert;
