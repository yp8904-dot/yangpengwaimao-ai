import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { requireUser, isAdminUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { orders, usageLogs } from "@/lib/db/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogoutButton } from "@/components/auth/logout-button";
import { LuCreditCard, LuDatabase, LuKeyRound, LuShieldCheck, LuUserRound } from "react-icons/lu";

const planLabelMap = {
  trial: "试用版",
  starter: "体验版",
  pro: "接单版",
  team: "团队版",
} as const;

export default async function AccountPage() {
  const user = await requireUser();
  const db = getDb();
  const planLabel = planLabelMap[user.plan as keyof typeof planLabelMap] || user.plan;
  const userOrders = await db.select().from(orders).where(eq(orders.userId, user.id)).orderBy(desc(orders.createdAt));
  const userUsage = await db.select().from(usageLogs).where(eq(usageLogs.userId, user.id)).orderBy(desc(usageLogs.createdAt));
  const showAdmin = isAdminUser(user.email);

  return (
    <div className="min-h-screen grid-bg bg-background px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Badge className="rounded-full bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">账户中心</Badge>
            <h1 className="mt-4 text-4xl font-black tracking-tight">真正 SaaS 必备的账户页面</h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">
              现在这里已经接上真实账户信息、订单记录、额度流水。后面只要换成真实支付网关，就能直接对外卖。
            </p>
          </div>
          <div className="flex items-center gap-2">
            {showAdmin ? <Link href="/admin"><Button variant="outline">运营后台</Button></Link> : null}
            <LogoutButton variant="outline" />
          </div>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          <Card className="glass-card lg:col-span-2">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <LuUserRound className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-black">当前账户</h2>
                  <p className="text-sm text-muted-foreground">{user.email} · {user.companyName || user.name}</p>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  ["当前套餐", planLabel],
                  ["剩余额度", `${user.credits} 条视频`],
                  ["账号状态", user.status === "active" ? "正常" : "已停用"],
                  ["注册时间", user.createdAt ? new Date(user.createdAt).toLocaleDateString("zh-CN") : "刚刚"],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-border bg-background p-4">
                    <div className="text-xs text-muted-foreground">{label}</div>
                    <div className="mt-1 text-lg font-bold">{value}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="space-y-3 p-6">
              <h2 className="text-xl font-black">账户安全</h2>
              <div className="flex items-center gap-2 text-sm"><LuShieldCheck className="h-4 w-4 text-emerald-500" /> 已开启本地账户登录</div>
              <div className="flex items-center gap-2 text-sm"><LuKeyRound className="h-4 w-4 text-primary" /> 下一步可接短信 / 邮箱验证码</div>
              <div className="flex items-center gap-2 text-sm"><LuDatabase className="h-4 w-4 text-amber-500" /> 数据存储：本地 SQLite</div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <LuCreditCard className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-black">订阅与支付</h2>
              </div>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                套餐购买已经能增加额度并生成订单。后续只要接微信、支付宝或 Stripe，就能变成真实收费系统。
              </p>
              <Link href="/pricing" className="mt-5 inline-block">
                <Button className="brand-gradient text-white">去购买套餐</Button>
              </Link>
              <div className="mt-5 space-y-3">
                {userOrders.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-background p-4 text-sm text-muted-foreground">还没有订单，先去开通一个套餐。</div>
                ) : userOrders.slice(0, 5).map((order) => (
                  <div key={order.id} className="rounded-2xl border border-border bg-background p-4 text-sm">
                    <div className="font-semibold">{order.planName}</div>
                    <div className="mt-1 text-muted-foreground">金额：¥{order.amount} · 增加额度：{order.creditsAdded}</div>
                    <div className="mt-1 text-xs text-primary">{new Date(order.createdAt ?? new Date()).toLocaleString("zh-CN")}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <h2 className="text-xl font-black">额度流水</h2>
              <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                {userUsage.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-background p-4">还没有额度变动记录。</div>
                ) : userUsage.slice(0, 6).map((item) => (
                  <div key={item.id} className="rounded-2xl border border-border bg-background p-4">
                    <div className="font-semibold text-foreground">{item.note || item.action}</div>
                    <div className="mt-1">变动：{item.creditsChanged > 0 ? `+${item.creditsChanged}` : item.creditsChanged} 条</div>
                    <div className="mt-1 text-xs text-primary">{new Date(item.createdAt ?? new Date()).toLocaleString("zh-CN")}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
