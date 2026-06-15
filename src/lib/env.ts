export type AppEnv = {
  nodeEnv: "development" | "production" | "test";
  appName: string;
  appUrl: string;
  authCookieSecure: boolean;
  sessionDays: number;
  databasePath: string;
  adminEmails: string[];
  paymentMode: "mock" | "wechat" | "alipay" | "stripe";
  wechatPayEnabled: boolean;
  alipayEnabled: boolean;
  stripeEnabled: boolean;
};

function parseBoolean(value: string | undefined, fallback = false) {
  if (value == null) return fallback;
  return ["1", "true", "yes", "on"].includes(value.trim().toLowerCase());
}

function parseNumber(value: string | undefined, fallback: number) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function parseList(value: string | undefined, fallback: string[]) {
  if (!value?.trim()) return fallback;
  return value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

const nodeEnv = (process.env.NODE_ENV as AppEnv["nodeEnv"]) || "development";

export const appEnv: AppEnv = {
  nodeEnv,
  appName: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "爆款视频工厂",
  appUrl: process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000",
  authCookieSecure: parseBoolean(process.env.AUTH_COOKIE_SECURE, nodeEnv === "production"),
  sessionDays: parseNumber(process.env.AUTH_SESSION_DAYS, 30),
  databasePath: process.env.DATABASE_PATH?.trim() || "data/sqlite.db",
  adminEmails: parseList(process.env.ADMIN_EMAILS, ["demo@vip.com", "admin@vip.com"]),
  paymentMode: (process.env.PAYMENT_MODE as AppEnv["paymentMode"]) || "mock",
  wechatPayEnabled: parseBoolean(process.env.WECHAT_PAY_ENABLED, false),
  alipayEnabled: parseBoolean(process.env.ALIPAY_ENABLED, false),
  stripeEnabled: parseBoolean(process.env.STRIPE_ENABLED, false),
};

export function isProductionEnv() {
  return appEnv.nodeEnv === "production";
}
