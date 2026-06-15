"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  LuArrowRight,
  LuBadgeCheck,
  LuChartBar,
  LuBot,
  LuCheck,
  LuChevronRight,
  LuClock3,
  LuFilm,
  LuLayers3,
  LuLoaderCircle,
  LuPackage,
  LuPlay,
  LuRocket,
  LuSettings,
  LuTriangleAlert,
  LuVideo,
  LuWallet,
  LuZap,
} from "react-icons/lu";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSettingsStore } from "@/lib/stores/settings-store";
import { exampleShowcase } from "@/lib/examples";

interface ProjectItem {
  id: string;
  name: string;
  productName: string | null;
  status: string;
  updatedAt: string | null;
}

const statusMap: Record<string, { label: string; color: string }> = {
  draft: { label: "草稿", color: "bg-zinc-500/20 text-zinc-500" },
  scripting: { label: "脚本中", color: "bg-blue-500/20 text-blue-500" },
  assets: { label: "素材中", color: "bg-purple-500/20 text-purple-500" },
  video: { label: "生成中", color: "bg-amber-500/20 text-amber-600" },
  composing: { label: "合成中", color: "bg-cyan-500/20 text-cyan-600" },
  done: { label: "已完成", color: "bg-emerald-500/20 text-emerald-600" },
};

const platformCards = [
  {
    icon: LuPackage,
    title: "商品库沉淀",
    desc: "商品图片、卖点、价格、品牌素材统一管理，同一个商品可以反复生成不同风格视频。",
  },
  {
    icon: LuBot,
    title: "AI 脚本矩阵",
    desc: "一键生成痛点种草、价格福利、测评对比、剧情口播等多套抖音带货脚本。",
  },
  {
    icon: LuVideo,
    title: "自动合成视频",
    desc: "FFmpeg 合成竖屏短视频，包含转场、字幕、贴片、价格卡和平台发布文案。",
  },
];

const workflow = ["录入商品", "生成脚本", "生成素材", "合成视频", "导出发布"];

const pricing = [
  {
    name: "体验版",
    price: "¥99",
    unit: "/ 10 条视频",
    desc: "适合先给商家做样片，验证接单能力。",
    features: ["10 条竖屏视频额度", "基础带货脚本", "商品库管理", "本地导出 MP4"],
    highlight: false,
  },
  {
    name: "接单版",
    price: "¥399",
    unit: "/ 月",
    desc: "适合每天接商家单，目标一天 500 元。",
    features: ["100 条视频额度", "批量商品出片", "爆款复刻入口", "抖音/快手/小红书文案", "品牌水印和片尾"],
    highlight: true,
  },
  {
    name: "团队版",
    price: "¥999",
    unit: "/ 月",
    desc: "适合代运营团队或多店铺批量生产。",
    features: ["500 条视频额度", "多账号素材库", "模板复用", "团队工作台", "优先接入数字人"],
    highlight: false,
  },
];

export default function HomePage() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/project");
        const data = res.ok ? await res.json() : [];
        if (!cancelled) setProjects(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setProjects([]);
      } finally {
        if (!cancelled) setLoadingProjects(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { llm, providers } = useSettingsStore();
  const isConfigured = llm.apiKey.length > 0;
  const hasAnyProvider = Object.values(providers).some((p) => p.enabled && p.apiKey.length > 0);

  const stats = useMemo(() => {
    const done = projects.filter((item) => item.status === "done").length;
    const running = projects.filter((item) => ["scripting", "assets", "video", "composing"].includes(item.status)).length;
    return [
      { label: "项目总数", value: projects.length || 0, icon: LuLayers3 },
      { label: "已完成视频", value: done, icon: LuBadgeCheck },
      { label: "生成中任务", value: running, icon: LuClock3 },
      { label: "建议日目标", value: "¥500", icon: LuWallet },
    ];
  }, [projects]);

  return (
    <div className="min-h-screen grid-bg bg-background">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl brand-gradient shadow-lg shadow-primary/20">
              <LuZap className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-lg font-black tracking-tight">爆款视频工厂</div>
              <div className="text-[11px] text-muted-foreground">AI 电商带货 SaaS</div>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">功能</a>
            <a href="#workflow" className="hover:text-foreground">流程</a>
            <a href="#pricing" className="hover:text-foreground">定价</a>
            <a href="#workspace" className="hover:text-foreground">工作台</a>
            <Link href="/dashboard" className="hover:text-foreground">控制台</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden sm:block">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                登录
              </Button>
            </Link>
            <Link href="/pricing" className="hidden sm:block">
              <Button variant="outline" size="sm">
                看套餐
              </Button>
            </Link>
            <Link href="/settings">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                <LuSettings className="h-4 w-4" />
                <span className="ml-1.5 hidden sm:inline">设置</span>
              </Button>
            </Link>
            <Link href="/project/new">
              <Button size="sm" className="brand-gradient text-white shadow-lg shadow-primary/20">
                开始生成
                <LuArrowRight className="ml-1.5 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <Badge className="mb-5 rounded-full bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">
              给商家批量做抖音/快手/小红书带货视频
            </Badge>
            <h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
              商品图进来，
              <span className="brand-gradient-text">带货视频出去</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              把「带货剪手」升级成可售卖的 SaaS 平台：商品库、AI 脚本、爆款复刻、批量出片、视频合成、发布文案一条龙。目标不是做玩具，而是帮你接商家单、一天冲 500 元。
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/project/new">
                <Button size="lg" className="h-12 rounded-full brand-gradient px-7 text-white shadow-xl shadow-primary/25">
                  新建带货视频
                  <LuRocket className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/examples/showcase">
                <Button size="lg" variant="outline" className="h-12 rounded-full px-7">
                  看示例作品
                  <LuPlay className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>

            <div className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.label} className="glass-card">
                    <CardContent className="p-4">
                      <Icon className="mb-2 h-4 w-4 text-primary" />
                      <div className="text-2xl font-black">{item.value}</div>
                      <div className="text-xs text-muted-foreground">{item.label}</div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          <Card className="glass-card overflow-hidden border-primary/20 shadow-2xl shadow-primary/10">
            <CardContent className="p-0">
              <div className="border-b border-border bg-muted/30 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-muted-foreground">SaaS 工作台</div>
                    <div className="text-xl font-black">今日带货视频生产线</div>
                  </div>
                  <Badge className="bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/15">运行中</Badge>
                </div>
              </div>
              <div className="space-y-4 p-5">
                {[
                  ["商品库", "录入 20 个商品，复用素材和卖点", "76%"],
                  ["AI 脚本", "每个商品生成 3 套高转化脚本", "88%"],
                  ["素材生成", "分镜图、商品特写、价格贴片", "64%"],
                  ["视频合成", "竖屏 MP4 + 标题话题 + 封面文案", "52%"],
                ].map(([title, desc, width]) => (
                  <div key={title} className="rounded-2xl border border-border bg-background p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="font-semibold">{title}</div>
                      <div className="text-xs font-bold text-primary">{width}</div>
                    </div>
                    <div className="text-sm text-muted-foreground">{desc}</div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full brand-gradient" style={{ width }} />
                    </div>
                  </div>
                ))}
                <div className="rounded-2xl bg-foreground p-4 text-background">
                  <div className="text-sm opacity-70">接单模型</div>
                  <div className="mt-1 text-2xl font-black">3 单 × ¥199 = ¥597 / 天</div>
                  <div className="mt-2 text-sm opacity-75">主卖：一个商品 3 条不同风格带货视频。</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {!isConfigured && (
          <section className="mx-auto max-w-7xl px-6 pb-4">
            <Link href="/settings">
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 transition-colors hover:bg-amber-100">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100">
                    <LuTriangleAlert className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-amber-900">首次使用需要配置 AI 服务</h3>
                    <p className="mt-1 text-xs leading-6 text-amber-700">
                      需要配置 LLM（生成脚本）和至少一个 AI 平台（生成图片/视频）。当前检测：脚本服务 {isConfigured ? "已配置" : "未配置"}，素材服务 {hasAnyProvider ? "已配置" : "未配置"}。
                      <span className="ml-1 underline">点击前往设置 →</span>
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </section>
        )}

        <section id="features" className="mx-auto max-w-7xl px-6 py-14">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <Badge variant="secondary" className="mb-3">核心功能</Badge>
              <h2 className="text-3xl font-black tracking-tight">从工具改成平台，要有闭环</h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">不只是生成一个视频，而是让商家能持续录商品、批量出片、复用模板、看项目进度。</p>
            </div>
            <Link href="/products" className="hidden text-sm font-bold text-primary md:flex items-center">
              进入商品库 <LuChevronRight className="ml-1 h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {platformCards.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="card-hover glass-card">
                  <CardContent className="p-6">
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl brand-gradient shadow-lg shadow-primary/20">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="text-xl font-black">{item.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section id="workflow" className="mx-auto max-w-7xl px-6 py-14">
          <Card className="glass-card overflow-hidden">
            <CardContent className="p-8">
              <div className="mb-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
                <div>
                  <Badge variant="secondary" className="mb-3">生产流程</Badge>
                  <h2 className="text-3xl font-black tracking-tight">商家发图，当天交付 MP4</h2>
                  <p className="mt-3 text-muted-foreground leading-7">这就是你卖服务的标准流程：客户只提供商品图、价格、卖点，你用平台批量生成视频。</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-5">
                  {workflow.map((step, index) => (
                    <div key={step} className="rounded-2xl border border-border bg-background p-4 text-center">
                      <div className="mx-auto mb-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-black text-primary">{index + 1}</div>
                      <div className="text-sm font-bold">{step}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <Link href="/project/new">
                  <Button className="h-14 w-full rounded-2xl brand-gradient text-white">新建视频项目</Button>
                </Link>
                <Link href="/project/clone">
                  <Button variant="outline" className="h-14 w-full rounded-2xl">爆款复刻</Button>
                </Link>
                <Link href="/batch">
                  <Button variant="outline" className="h-14 w-full rounded-2xl">批量出片</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>

        <section id="pricing" className="mx-auto max-w-7xl px-6 py-14">
          <div className="mb-8 text-center">
            <Badge variant="secondary" className="mb-3">商业化定价</Badge>
            <h2 className="text-3xl font-black tracking-tight">先按服务赚钱，再升级订阅</h2>
            <p className="mt-3 text-muted-foreground">这些定价可以直接放到你的朋友圈、私信话术、落地页里。</p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {pricing.map((plan) => (
              <Card key={plan.name} className={`glass-card relative overflow-hidden ${plan.highlight ? "border-primary/40 shadow-2xl shadow-primary/10" : ""}`}>
                {plan.highlight && <div className="absolute right-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">推荐</div>}
                <CardContent className="p-6">
                  <h3 className="text-xl font-black">{plan.name}</h3>
                  <p className="mt-2 min-h-[48px] text-sm leading-6 text-muted-foreground">{plan.desc}</p>
                  <div className="mt-5 flex items-end gap-1">
                    <span className="text-4xl font-black">{plan.price}</span>
                    <span className="pb-1 text-sm text-muted-foreground">{plan.unit}</span>
                  </div>
                  <div className="mt-6 space-y-3">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-center gap-2 text-sm">
                        <LuCheck className="h-4 w-4 text-emerald-500" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                  <Link href="/project/new">
                    <Button className={`mt-6 w-full rounded-full ${plan.highlight ? "brand-gradient text-white" : ""}`} variant={plan.highlight ? "default" : "outline"}>
                      用这个方案开单
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="workspace" className="mx-auto max-w-7xl px-6 py-14">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <Badge variant="secondary" className="mb-3">应用工作台</Badge>
              <h2 className="text-3xl font-black tracking-tight">你的项目和样片</h2>
              <p className="mt-3 text-muted-foreground">这里保留原本的工具功能：创建项目、查看项目、看示例作品。</p>
            </div>
            <span className="text-sm text-muted-foreground">{projects.length} 个项目</span>
          </div>

          {loadingProjects ? (
            <Card className="glass-card">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <LuLoaderCircle className="mb-3 h-7 w-7 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">正在加载项目...</p>
              </CardContent>
            </Card>
          ) : projects.length === 0 ? (
            <Card className="glass-card">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted/60">
                  <LuVideo className="h-7 w-7 text-muted-foreground" />
                </div>
                <p className="mb-4 text-muted-foreground">还没有项目，先创建第一个带货视频项目。</p>
                <Link href="/project/new">
                  <Button className="brand-gradient text-white">创建项目</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => {
                const status = statusMap[project.status] ?? statusMap.draft;
                const dateStr = project.updatedAt ? new Date(project.updatedAt).toLocaleDateString("zh-CN") : "";
                return (
                  <Link key={project.id} href={`/project/${project.id}/script`}>
                    <Card className="card-hover glass-card cursor-pointer group">
                      <CardContent className="p-0">
                        <div className="relative aspect-video overflow-hidden rounded-t-lg bg-muted/40">
                          <div className="absolute inset-0 flex items-center justify-center">
                            <LuFilm className="h-8 w-8 text-muted-foreground/50" />
                          </div>
                          <div className="absolute right-2 top-2">
                            <Badge className={`${status.color} border-0 text-xs`}>{status.label}</Badge>
                          </div>
                        </div>
                        <div className="p-4">
                          <h3 className="truncate text-sm font-semibold transition-colors group-hover:text-primary">{project.name}</h3>
                          <p className="mt-1 text-xs text-muted-foreground">{project.productName || "未命名商品"}{dateStr ? ` · ${dateStr}` : ""}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_1fr]">
            <Link href="/examples/showcase">
              <Card className="card-hover glass-card cursor-pointer group h-full">
                <CardContent className="p-0">
                  <div className="grid gap-0 md:grid-cols-[220px_1fr]">
                    <div className="relative aspect-video overflow-hidden bg-muted/40 md:aspect-auto">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={exampleShowcase.cover} alt={exampleShowcase.title} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/15">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/20 backdrop-blur-sm">
                          <LuPlay className="h-5 w-5 text-white" />
                        </div>
                      </div>
                    </div>
                    <div className="p-5">
                      <Badge variant="secondary" className="mb-3">示例作品</Badge>
                      <h3 className="text-lg font-black group-hover:text-primary">{exampleShowcase.title}</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{exampleShowcase.styleLabel} · {exampleShowcase.shots.length} 个镜头 · {exampleShowcase.totalDuration}s</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Card className="glass-card">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                    <LuChartBar className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-black">今日接单建议</h3>
                    <p className="text-sm text-muted-foreground">主推 199 元 / 3 条视频套餐。</p>
                  </div>
                </div>
                <div className="mt-5 rounded-2xl bg-muted/40 p-4 text-sm leading-7 text-muted-foreground">
                  话术：老板你好，我可以把你的商品图做成抖音/快手/小红书带货视频，199 元做 3 条不同风格，当天交付 MP4。
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
