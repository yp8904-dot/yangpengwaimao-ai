import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { isAdminUser, requireUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogoutButton } from "@/components/auth/logout-button";
import { LuArrowRight, LuBadgeCheck, LuClock3, LuPackage, LuSparkles, LuVideo } from "react-icons/lu";

export default async function DashboardPage() {
  const user = await requireUser();
  const showAdmin = isAdminUser(user.email);
  const db = getDb();
  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, user.id))
    .orderBy(desc(projects.updatedAt));

  const totalProjects = userProjects.length;
  const doneProjects = userProjects.filter((item) => item.status === "done").length;
  const pendingProjects = userProjects.filter((item) => item.status !== "done").length;

  const cards = [
    { label: "当前套餐额度", value: `${user.credits} 条`, icon: LuVideo },
    { label: "我的项目", value: `${totalProjects} 个`, icon: LuPackage },
    { label: "待处理", value: `${pendingProjects} 个`, icon: LuClock3 },
    { label: "已完成", value: `${doneProjects} 个`, icon: LuBadgeCheck },
  ];

  return (
    <div className="min-h-screen grid-bg bg-background">
      <div className="border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div>
            <div className="text-lg font-black">爆款视频工厂</div>
            <div className="text-[11px] text-muted-foreground">SaaS 控制台</div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/pricing"><Button variant="ghost">套餐</Button></Link>
            <Link href="/account"><Button variant="ghost">账户</Button></Link>
            <Link href="/project/new"><Button className="brand-gradient text-white">新建项目</Button></Link>
            <LogoutButton variant="outline" />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge className="rounded-full bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">控制台</Badge>
            <h1 className="mt-3 text-3xl font-black tracking-tight">欢迎回来，{user.name}</h1>
            <p className="mt-2 text-muted-foreground">当前账号：{user.email} · 套餐：{user.plan} · 剩余额度：{user.credits} 条</p>
          </div>
          <Link href="/project/new">
            <Button className="brand-gradient text-white">
              立即开始
              <LuArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, icon: Icon }) => (
            <Card key={label} className="glass-card">
              <CardContent className="p-5">
                <Icon className="h-5 w-5 text-primary" />
                <div className="mt-3 text-3xl font-black">{value}</div>
                <div className="text-sm text-muted-foreground">{label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-black">我的最近项目</h2>
                  <p className="mt-1 text-sm text-muted-foreground">现在已经按账号隔离项目，不同用户的数据不会混在一起。</p>
                </div>
                <Badge variant="secondary">SaaS 模式</Badge>
              </div>
              <div className="mt-5 space-y-3">
                {userProjects.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-background p-6 text-sm text-muted-foreground">
                    你还没有项目，先新建一个带货视频项目吧。
                  </div>
                ) : (
                  userProjects.slice(0, 5).map((item, idx) => (
                    <div key={item.id} className="flex gap-3 rounded-2xl border border-border bg-background p-4">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-black text-primary">{idx + 1}</div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{item.name}</div>
                        <div className="mt-1 text-xs text-muted-foreground">商品：{item.productName || "未填写"} · 状态：{item.status}</div>
                      </div>
                      <Link href={`/project/${item.id}/script`}>
                        <Button variant="outline" size="sm">进入</Button>
                      </Link>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <LuSparkles className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-black">快速入口</h2>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  ["商品库", "/products"],
                  ["新建项目", "/project/new"],
                  ["爆款复刻", "/project/clone"],
                  ["设置 AI 服务", "/settings"],
                  ["账户中心", "/account"],
                  ...(showAdmin ? [["运营后台", "/admin"] as const] : []),
                ].map(([label, href]) => (
                  <Link key={label} href={href} className="block">
                    <div className="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-4 hover:border-primary/30 hover:bg-primary/5">
                      <span className="text-sm font-semibold">{label}</span>
                      <LuArrowRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
