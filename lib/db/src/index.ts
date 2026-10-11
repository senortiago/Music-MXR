import Database, { type Database as BetterSqlite3Database } from "better-sqlite3";
import { drizzle as drizzleSqlite, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import mysql, { type Pool as MysqlPool } from "mysql2/promise";
import { drizzle as drizzleMysql } from "drizzle-orm/mysql2";
import path from "node:path";
import fs from "node:fs";
import * as schema from "./schema";

export type DbClient = BetterSqlite3Database | MysqlPool;

const isMysql = Boolean(
  process.env.DB_TYPE === "mysql" ||
  process.env.DATABASE_URL?.startsWith("mysql:")
);

function createSqliteConnection(): { client: BetterSqlite3Database; db: any } {
  const defaultPath = path.resolve(process.cwd(), "data", "music_mxr.db");
  const dbPath = process.env.DATABASE_URL && !isMysql ? process.env.DATABASE_URL : defaultPath;
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  return {
    client: sqlite,
    db: drizzleSqlite(sqlite, { schema }),
  };
}

function createMysqlConnection(): { client: MysqlPool; db: any } {
  const pool = mysql.createPool(process.env.DATABASE_URL || "mysql://root:@localhost:3306/music_mxr");
  return {
    client: pool,
    db: drizzleMysql(pool, { schema: schema as any }),
  };
}

const connection = isMysql ? createMysqlConnection() : createSqliteConnection();

export const client: DbClient = connection.client;
export const db: any = connection.db;

export * from "./schema";
