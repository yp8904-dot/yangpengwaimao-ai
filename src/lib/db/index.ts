import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import * as schema from "./schema";
import { appEnv } from "@/lib/env";

// 数据库文件路径，放在项目根目录的 data 目录下
const DB_PATH = path.isAbsolute(appEnv.databasePath)
  ? appEnv.databasePath
  : path.join(process.cwd(), "data", path.basename(appEnv.databasePath));
const DB_DIR = path.dirname(DB_PATH);
// 迁移文件目录（drizzle-kit generate 产出，随仓库提交）
const MIGRATIONS_DIR = path.join(process.cwd(), "drizzle");

// 确保 data 目录存在
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// 创建 better-sqlite3 连接实例
const sqlite = new Database(DB_PATH);

// 开启 WAL 模式，提升并发读写性能
sqlite.pragma("journal_mode = WAL");
// 开启外键约束
sqlite.pragma("foreign_keys = ON");

// 创建 drizzle ORM 实例，绑定 schema 以支持关系查询
export const db = drizzle(sqlite, { schema });

// 开箱即用：启动时自动应用迁移，确保全新克隆/空库也能建好所有表
// （修复 issue #2「no such table: projects」——data/ 被 gitignore，开箱无表）
try {
  if (fs.existsSync(MIGRATIONS_DIR)) {
    migrate(db, { migrationsFolder: MIGRATIONS_DIR });
  }
} catch (err) {
  console.error("数据库迁移失败:", err);
}

// 补充 SaaS 账户表和项目归属字段，兼容已有本地数据库
try {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      company_name TEXT,
      plan TEXT NOT NULL DEFAULT 'trial',
      credits INTEGER NOT NULL DEFAULT 10,
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER,
      updated_at INTEGER
    );

    CREATE TABLE IF NOT EXISTS user_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      token TEXT NOT NULL UNIQUE,
      expires_at INTEGER NOT NULL,
      created_at INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      plan_code TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      amount INTEGER NOT NULL DEFAULT 0,
      credits_added INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'paid',
      payment_method TEXT NOT NULL DEFAULT '本地模拟支付',
      created_at INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS usage_logs (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      project_id TEXT,
      action TEXT NOT NULL,
      credits_changed INTEGER NOT NULL DEFAULT 0,
      note TEXT,
      created_at INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
    );
  `);

  const projectColumns = sqlite.prepare("PRAGMA table_info(projects)").all() as Array<{ name: string }>;
  const hasUserId = projectColumns.some((column) => column.name === "user_id");
  if (!hasUserId) {
    sqlite.exec("ALTER TABLE projects ADD COLUMN user_id TEXT;");
  }
} catch (err) {
  console.error("SaaS 账户表初始化失败:", err);
}

// 兼容函数式调用
export function getDb() {
  return db;
}
