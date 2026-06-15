"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { LuArrowRight, LuMail, LuLock, LuShieldCheck, LuZap } from "react-icons/lu";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@vip.com");
  const [password, setPassword] = useState("12345678");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (loading) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "登录失败，请重试");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("登录失败，请稍后再试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg bg-background px-6 py-12">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div>
          <Badge className="mb-4 rounded-full bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">
            爆款视频工厂 · SaaS 控制台
          </Badge>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">登录后继续生成带货视频</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
            这是给商家和代运营团队用的工作台：商品库、脚本、素材、视频、导出、套餐、订单都在一个账号里管理。
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              "项目隔离",
              "套餐额度",
              "团队协作",
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-border bg-background p-4 text-sm font-semibold">
                <LuShieldCheck className="mb-2 h-5 w-5 text-primary" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <Card className="glass-card shadow-2xl shadow-primary/10">
          <CardContent className="p-8">
            <div className="mb-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <LuZap className="h-4 w-4 text-primary" />
                进入控制台
              </div>
              <h2 className="mt-2 text-2xl font-black">登录你的 SaaS 账户</h2>
              <p className="mt-1 text-sm text-muted-foreground">现在已经接上真实本地账户系统，可以直接注册、登录、进入控制台。</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>邮箱</Label>
                <div className="relative mt-2">
                  <LuMail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-9" placeholder="请输入邮箱" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <div>
                <Label>密码</Label>
                <div className="relative mt-2">
                  <LuLock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-9" type="password" placeholder="请输入密码" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
              </div>
            </div>

            {error ? <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</div> : null}

            <div className="mt-6 flex flex-col gap-3">
              <Button className="w-full brand-gradient text-white" onClick={handleLogin} disabled={loading}>
                {loading ? "正在登录..." : "登录并进入控制台"}
                <LuArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Link href="/register">
                <Button variant="outline" className="w-full">还没有账号？去注册</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
