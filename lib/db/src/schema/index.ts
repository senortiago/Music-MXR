import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

export const tracksTable = sqliteTable("tracks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  artist: text("artist").default(""),
  album: text("album").default(""),
  duration: integer("duration").default(0),
  bpm: integer("bpm"),
  key: text("key"),
  filePath: text("file_path"),
  fileType: text("file_type"),
  tags: text("tags"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const playlistsTable = sqliteTable("playlists", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  tracksJson: text("tracks_json").default("[]"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const playHistoryTable = sqliteTable("play_history", {
  id: text("id").primaryKey(),
  trackTitle: text("track_title").notNull(),
  artist: text("artist").default(""),
  deck: text("deck"),
  playedAt: integer("played_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const userSettingsTable = sqliteTable("user_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const insertTrackSchema = createInsertSchema(tracksTable);
export const selectTrackSchema = createSelectSchema(tracksTable);
export type InsertTrack = typeof tracksTable.$inferInsert;
export type Track = typeof tracksTable.$inferSelect;

export const insertPlaylistSchema = createInsertSchema(playlistsTable);
export const selectPlaylistSchema = createSelectSchema(playlistsTable);
export type InsertPlaylist = typeof playlistsTable.$inferInsert;
export type Playlist = typeof playlistsTable.$inferSelect;

export const insertPlayHistorySchema = createInsertSchema(playHistoryTable);
export const selectPlayHistorySchema = createSelectSchema(playHistoryTable);
export type InsertPlayHistory = typeof playHistoryTable.$inferInsert;
export type PlayHistory = typeof playHistoryTable.$inferSelect;

export const insertUserSettingsSchema = createInsertSchema(userSettingsTable);
export const selectUserSettingsSchema = createSelectSchema(userSettingsTable);
export type InsertUserSettings = typeof userSettingsTable.$inferInsert;
export type UserSettings = typeof userSettingsTable.$inferSelect;