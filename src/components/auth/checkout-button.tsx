"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function CheckoutButton({ planCode, highlight = false }: { planCode: string; highlight?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode }),
      });

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "购买失败，请稍后重试");
        return;
      }

      alert(`购买成功，当前剩余额度：${data.credits} 条`);
      router.push("/account");
      router.refresh();
    } catch {
      alert("购买失败，请稍后再试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button className={`w-full ${highlight ? "brand-gradient text-white" : ""}`} variant={highlight ? "default" : "outline"} onClick={handleCheckout} disabled={loading}>
      {loading ? "处理中..." : "立即开通"}
    </Button>
  );
}
