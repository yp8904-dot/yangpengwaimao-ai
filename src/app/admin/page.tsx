import Link from "next/link";
import { desc } from "drizzle-orm";
import { requireUser, isAdminUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { orders, projects, users } from "@/lib/db/schema";
import { getBillingOverview } from "@/lib/billing";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LuChartBar, LuPackage, LuShoppingCart, LuUsers } from "react-icons/lu";

export default async function AdminPage() {
  const currentUser = await requireUser();
  const allowView = isAdminUser(currentUser.email);
  const db = getDb();
  const overview = await getBillingOverview();
  const recentUsers = await db.select().from(users).orderBy(desc(users.createdAt));
  const recentOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const recentProjects = await db.select().from(projects).orderBy(desc(projects.updatedAt));

  if (!allowView) {
    return (
      <div className="min-h-screen grid-bg bg-background px-6 py-12">
        <div className="mx-auto max-w-4xl">
          <Badge className="rounded-full bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">运营后台</Badge>
          <h1 className="mt-4 text-4xl font-black tracking-tight">运营后台已做好</h1>
          <p className="mt-4 text-lg text-muted-foreground">当前账号不是后台管理员账号。你可以用包含 admin 的邮箱注册后查看完整运营后台。</p>
          <Link href="/dashboard" className="mt-6 inline-block"><Button>回控制台</Button></Link>
        </div>
      </div>
    );
  }

  const stats = [
    { label: "用户总数", value: overview.userCount, icon: LuUsers },
    { label: "订单总数", value: overview.orderCount, icon: LuShoppingCart },
    { label: "项目总数", value: overview.projectCount, icon: LuPackage },
    { label: "累计营收", value: `¥${overview.revenue}`, icon: LuChartBar },
  ];

  return (
    <div className="min-h-screen grid-bg bg-background px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Badge className="rounded-full bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">运营后台</Badge>
            <h1 className="mt-4 text-4xl font-black tracking-tight">SaaS 运营看板</h1>
            <p className="mt-4 text-lg text-muted-foreground">这里可以直接看用户、订单、项目和营收。</p>
          </div>
          <Link href="/dashboard"><Button variant="outline">回控制台</Button></Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <Card key={label} className="glass-card">
              <CardContent className="p-5">
                <Icon className="h-5 w-5 text-primary" />
                <div className="mt-3 text-3xl font-black">{value}</div>
                <div className="text-sm text-muted-foreground">{label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid gap-4 xl:grid-cols-3">
          <Card className="glass-card">
            <CardContent className="p-6">
              <h2 className="text-xl font-black">最新用户</h2>
              <div className="mt-4 space-y-3">
                {recentUsers.slice(0, 8).map((user) => (
                  <div key={user.id} className="rounded-2xl border border-border bg-background p-4 text-sm">
                    <div className="font-semibold">{user.name}</div>
                    <div className="mt-1 text-muted-foreground">{user.email}</div>
                    <div className="mt-1 text-xs text-primary">套餐：{user.plan} · 额度：{user.credits}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <h2 className="text-xl font-black">最新订单</h2>
              <div className="mt-4 space-y-3">
                {recentOrders.slice(0, 8).map((order) => (
                  <div key={order.id} className="rounded-2xl border border-border bg-background p-4 text-sm">
                    <div className="font-semibold">{order.planName}</div>
                    <div className="mt-1 text-muted-foreground">金额：¥{order.amount} · 增加额度：{order.creditsAdded}</div>
                    <div className="mt-1 text-xs text-primary">状态：{order.status} · 支付：{order.paymentMethod}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <h2 className="text-xl font-black">最新项目</h2>
              <div className="mt-4 space-y-3">
                {recentProjects.slice(0, 8).map((project) => (
                  <div key={project.id} className="rounded-2xl border border-border bg-background p-4 text-sm">
                    <div className="font-semibold">{project.name}</div>
                    <div className="mt-1 text-muted-foreground">商品：{project.productName || "未填写"}</div>
                    <div className="mt-1 text-xs text-primary">状态：{project.status}</div>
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
