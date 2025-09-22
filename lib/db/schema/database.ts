import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  text,
  timestamp,
  uuid,
  decimal,
  date as pgDate,
} from "drizzle-orm/pg-core";

import { createTable } from "../table-creator";
import { users } from "./auth";
import { workspaces } from "./app";

// Database Views (Table, Board, Calendar, Gallery, List, Timeline)
export const databaseViews = createTable("database_views", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  databaseId: uuid("database_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'table', 'board', 'calendar', 'gallery', 'list', 'timeline'
  isDefault: boolean("is_default").notNull().default(false),
  configuration: jsonb("configuration"), // View-specific settings
  sortBy: jsonb("sort_by"), // Array of sort configurations
  filterBy: jsonb("filter_by"), // Array of filter configurations
  groupBy: text("group_by"), // Property ID to group by
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// Database Properties (Schema definition)
export const databaseProperties = createTable("database_properties", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  databaseId: uuid("database_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'text', 'number', 'select', 'multi_select', 'date', 'person', 'files', 'checkbox', 'url', 'email', 'phone_number', 'formula', 'relation', 'rollup', 'created_time', 'created_by', 'last_edited_time', 'last_edited_by'
  options: jsonb("options"), // Select options, formula, relation config, etc.
  position: integer("position").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Database Records (Rows in a database)
export const databaseRecords = createTable("database_records", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  databaseId: uuid("database_id").notNull(),
  properties: jsonb("properties").notNull(), // All property values as JSON
  position: integer("position").default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  createdBy: uuid("created_by").references(() => users.id),
  lastEditedBy: uuid("last_edited_by").references(() => users.id),
});

// Database Templates
export const databaseTemplates = createTable("database_templates", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon").default("📊"),
  category: text("category").notNull(), // 'project_management', 'content_calendar', 'crm', 'inventory', 'custom'
  properties: jsonb("properties").notNull(), // Property definitions
  sampleData: jsonb("sample_data"), // Sample records
  views: jsonb("views"), // Default views
  isPublic: boolean("is_public").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  createdBy: uuid("created_by").references(() => users.id),
});

// Page Templates
export const pageTemplates = createTable("page_templates", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  workspaceId: uuid("workspace_id").references(() => workspaces.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  icon: text("icon").default("📄"),
  content: text("content"), // HTML/JSON content
  category: text("category").notNull(), // 'meeting_notes', 'project_brief', 'personal', 'custom'
  isDefault: boolean("is_default").notNull().default(false),
  isPublic: boolean("is_public").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  createdBy: uuid("created_by").references(() => users.id),
});

// Comments for collaboration
export const comments = createTable("comments", {
  id: uuid("id").defaultRandom().primaryKey().notNull(),
  pageId: uuid("page_id"), // Can be file_id or database_record_id
  content: text("content").notNull(),
  resolved: boolean("resolved").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  createdBy: uuid("created_by").references(() => users.id).notNull(),
  parentCommentId: uuid("parent_comment_id"), // For replies
});

// Relations
export const databaseViewsRelations = relations(databaseViews, ({ one, many }) => ({
  properties: many(databaseProperties),
  records: many(databaseRecords),
}));

export const databasePropertiesRelations = relations(databaseProperties, ({ one }) => ({
  database: one(databaseViews, {
    fields: [databaseProperties.databaseId],
    references: [databaseViews.id],
  }),
}));

export const databaseRecordsRelations = relations(databaseRecords, ({ one, many }) => ({
  database: one(databaseViews, {
    fields: [databaseRecords.databaseId],
    references: [databaseViews.id],
  }),
  createdByUser: one(users, {
    fields: [databaseRecords.createdBy],
    references: [users.id],
  }),
  lastEditedByUser: one(users, {
    fields: [databaseRecords.lastEditedBy],
    references: [users.id],
  }),
  comments: many(comments),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  createdByUser: one(users, {
    fields: [comments.createdBy],
    references: [users.id],
  }),
  parentComment: one(comments, {
    fields: [comments.parentCommentId],
    references: [comments.id],
  }),
  replies: many(comments),
}));