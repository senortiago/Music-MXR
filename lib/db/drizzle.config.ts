import { defineConfig } from "drizzle-kit";
import path from "node:path";
import fs from "node:fs";

const isMysql = Boolean(
  process.env.DB_TYPE === "mysql" ||
  process.env.DATABASE_URL?.startsWith("mysql:")
);

const defaultSqlitePath = path.resolve(__dirname, "../../data/music_mxr.db").replace(/\\/g, "/");
const sqlitePath = (process.env.DATABASE_URL && !isMysql ? process.env.DATABASE_URL : defaultSqlitePath).replace(/\\/g, "/");

if (!isMysql) {
  const dir = path.dirname(defaultSqlitePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export default defineConfig({
  schema: "./src/schema/index.ts",
  dialect: isMysql ? "mysql" : "sqlite",
  dbCredentials: isMysql
    ? {
        url: process.env.DATABASE_URL || "mysql://root:@localhost:3306/music_mxr",
      }
    : {
        url: sqlitePath,
      },
});
