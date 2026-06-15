import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckoutButton } from "@/components/auth/checkout-button";
import { billingPlans } from "@/lib/billing";
import { LuCheck, LuArrowRight, LuPackage, LuVideo, LuChartBar, LuUsers } from "react-icons/lu";

export default function PricingPage() {
  return (
    <div className="min-h-screen grid-bg bg-background">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="mx-auto max-w-3xl text-center">
          <Badge className="mb-4 rounded-full bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">
            SaaS 定价
          </Badge>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">先按服务赚钱，再做订阅 SaaS</h1>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">
            现在已经接上本地购买流程：选套餐、增加额度、记录订单、进入账户中心查看。
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {billingPlans.map((plan) => (
            <Card key={plan.code} className={`glass-card relative overflow-hidden ${"highlight" in plan && plan.highlight ? "border-primary/40 shadow-2xl shadow-primary/10" : ""}`}>
              {"highlight" in plan && plan.highlight && <div className="absolute right-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">推荐</div>}
              <CardContent className="p-6">
                <h2 className="text-2xl font-black">{plan.name}</h2>
                <p className="mt-2 min-h-[48px] text-sm leading-6 text-muted-foreground">{plan.desc}</p>
                <div className="mt-5 flex items-end gap-1">
                  <span className="text-4xl font-black">¥{plan.price}</span>
                  <span className="pb-1 text-sm text-muted-foreground">/ 套餐</span>
                </div>
                <div className="mt-2 text-sm text-primary">可增加 {plan.credits} 条视频额度</div>
                <div className="mt-6 space-y-3">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-sm">
                      <LuCheck className="h-4 w-4 text-emerald-500" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex gap-3">
                  <div className="flex-1">
                    <CheckoutButton planCode={plan.code} highlight={Boolean("highlight" in plan && plan.highlight)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            [LuPackage, "商品库", "统一管理商品图和卖点"],
            [LuVideo, "视频出片", "自动生成可发布 MP4"],
            [LuChartBar, "数据看板", "看项目和交付进度"],
            [LuUsers, "团队协作", "适合商家和代运营"],
          ].map(([Icon, title, desc]) => (
            <Card key={title as string} className="glass-card">
              <CardContent className="p-5">
                <Icon className="h-5 w-5 text-primary" />
                <h3 className="mt-3 font-bold">{title as string}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{desc as string}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-10 flex justify-center gap-3">
          <Link href="/dashboard">
            <Button className="brand-gradient text-white">
              进入控制台
              <LuArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/account">
            <Button variant="outline">查看订单和额度</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
