import { text, timestamp, uuid } from "drizzle-orm/pg-core";

import { createTable } from "../table-creator";

// User table with authentication support
export const users = createTable("users", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  name: text("name"),
  email: text("email"),
  image: text("image"),
  username: text("username"),
  // TODO: Implement proper password hashing with bcrypt/argon2 before adding password field
  createdAt: timestamp("created_at", {
    withTimezone: true,
    mode: "string",
  })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", {
    withTimezone: true,
    mode: "string",
  })
    .defaultNow()
    .notNull(),
});
