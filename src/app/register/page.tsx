"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { LuArrowRight, LuMail, LuUser, LuShieldCheck, LuSparkles, LuLock } from "react-icons/lu";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("云朵衣橱");
  const [companyName, setCompanyName] = useState("云朵衣橱");
  const [email, setEmail] = useState("demo@vip.com");
  const [password, setPassword] = useState("12345678");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async () => {
    if (loading) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, companyName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "注册失败，请重试");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("注册失败，请稍后再试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg bg-background px-6 py-12">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div>
          <Badge className="mb-4 rounded-full bg-primary/10 px-4 py-1.5 text-primary hover:bg-primary/10">
            免费试用 · 先做样片再决定
          </Badge>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">注册一个真正的带货 SaaS 账号</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
            给商家、代运营、跨境卖家使用的工作台：注册后可创建项目、保存商品库、生成脚本、管理视频输出。
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              "免费试用",
              "项目保存",
              "多端访问",
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-border bg-background p-4 text-sm font-semibold">
                <LuSparkles className="mb-2 h-5 w-5 text-primary" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <Card className="glass-card shadow-2xl shadow-primary/10">
          <CardContent className="p-8">
            <div className="mb-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
                <LuShieldCheck className="h-4 w-4 text-primary" />
                创建账号
              </div>
              <h2 className="mt-2 text-2xl font-black">注册你的 SaaS 账户</h2>
              <p className="mt-1 text-sm text-muted-foreground">注册后会自动登录，并给你开通试用额度。</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label>名称 / 公司名</Label>
                <div className="relative mt-2">
                  <LuUser className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-9" placeholder="例如：云朵衣橱" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
              </div>
              <div>
                <Label>店铺 / 公司</Label>
                <div className="relative mt-2">
                  <LuUser className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-9" placeholder="例如：云朵衣橱" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                </div>
              </div>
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
                  <Input className="pl-9" type="password" placeholder="至少 6 位密码" value={password} onChange={(e) => setPassword(e.target.value)} />
                </div>
              </div>
            </div>

            {error ? <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">{error}</div> : null}

            <div className="mt-6 flex flex-col gap-3">
              <Button className="w-full brand-gradient text-white" onClick={handleRegister} disabled={loading}>
                {loading ? "正在注册..." : "注册并进入控制台"}
                <LuArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Link href="/login">
                <Button variant="outline" className="w-full">已有账号？去登录</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
