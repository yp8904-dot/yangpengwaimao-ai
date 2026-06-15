import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { orders, projects, usageLogs, users } from "@/lib/db/schema";

export const billingPlans = [
  {
    code: "starter",
    name: "体验版",
    price: 99,
    credits: 10,
    desc: "适合先给商家做样片，验证接单。",
    features: ["10 条视频额度", "基础脚本生成", "本地导出 MP4"],
  },
  {
    code: "pro",
    name: "接单版",
    price: 399,
    credits: 100,
    desc: "适合每天接商家单，目标一天挣 500 元。",
    features: ["100 条视频额度", "批量商品出片", "爆款复刻入口", "平台文案生成"],
    highlight: true,
  },
  {
    code: "team",
    name: "团队版",
    price: 999,
    credits: 500,
    desc: "适合团队协作、多账号批量生产。",
    features: ["500 条视频额度", "团队工作台", "模板复用", "优先接入数字人"],
  },
] as const;

export type BillingPlan = (typeof billingPlans)[number];

export function getBillingPlan(planCode: string) {
  return billingPlans.find((plan) => plan.code === planCode) || null;
}

export async function purchasePlan(userId: string, planCode: string, paymentMethod = "本地模拟支付") {
  const db = getDb();
  const plan = getBillingPlan(planCode);
  if (!plan) {
    throw new Error("套餐不存在");
  }

  const result = await db.select().from(users).where(eq(users.id, userId));
  const user = result[0];
  if (!user) {
    throw new Error("用户不存在");
  }

  const nextCredits = (user.credits || 0) + plan.credits;

  await db.update(users).set({
    plan: plan.code as "starter" | "pro" | "team",
    credits: nextCredits,
    updatedAt: new Date(),
  }).where(eq(users.id, userId));

  const insertedOrder = await db.insert(orders).values({
    userId,
    planCode: plan.code,
    planName: plan.name,
    amount: plan.price,
    creditsAdded: plan.credits,
    status: "paid",
    paymentMethod,
  }).returning();

  await db.insert(usageLogs).values({
    userId,
    action: "purchase_plan",
    creditsChanged: plan.credits,
    note: `购买套餐：${plan.name}`,
  });

  return { plan, order: insertedOrder[0], nextCredits };
}

export async function consumeCredit(input: { userId: string; projectId?: string; action: string; note?: string; amount?: number }) {
  const db = getDb();
  const cost = Math.max(1, input.amount ?? 1);
  const result = await db.select().from(users).where(eq(users.id, input.userId));
  const user = result[0];

  if (!user) {
    throw new Error("用户不存在");
  }

  if ((user.credits || 0) < cost) {
    throw new Error("当前套餐额度不足，请先升级套餐后再生成");
  }

  const nextCredits = (user.credits || 0) - cost;
  await db.update(users).set({ credits: nextCredits, updatedAt: new Date() }).where(eq(users.id, input.userId));
  await db.insert(usageLogs).values({
    userId: input.userId,
    projectId: input.projectId || null,
    action: input.action,
    creditsChanged: -cost,
    note: input.note || "扣减额度",
  });

  return nextCredits;
}

export async function listUserOrders(userId: string) {
  const db = getDb();
  return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
}

export async function getBillingOverview() {
  const db = getDb();
  const [userCountRow] = await db.select({ value: sql<number>`count(*)` }).from(users);
  const [orderCountRow] = await db.select({ value: sql<number>`count(*)` }).from(orders);
  const [projectCountRow] = await db.select({ value: sql<number>`count(*)` }).from(projects);
  const [revenueRow] = await db.select({ value: sql<number>`coalesce(sum(amount), 0)` }).from(orders);
  const [creditsRow] = await db.select({ value: sql<number>`coalesce(sum(credits_added), 0)` }).from(orders);

  return {
    userCount: Number(userCountRow?.value || 0),
    orderCount: Number(orderCountRow?.value || 0),
    projectCount: Number(projectCountRow?.value || 0),
    revenue: Number(revenueRow?.value || 0),
    soldCredits: Number(creditsRow?.value || 0),
  };
}
