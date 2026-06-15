import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { purchasePlan } from "@/lib/billing";
import { appEnv } from "@/lib/env";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "请先登录后再购买套餐" }, { status: 401 });
    }

    const body = await req.json();
    const planCode = String(body.planCode ?? "").trim();
    const paymentMethod =
      appEnv.paymentMode === "mock"
        ? "本地模拟支付"
        : appEnv.paymentMode === "wechat"
          ? "微信支付（待接商户）"
          : appEnv.paymentMode === "alipay"
            ? "支付宝（待接商户）"
            : "Stripe（待接密钥）";
    const result = await purchasePlan(user.id, planCode, paymentMethod);

    return NextResponse.json({
      success: true,
      plan: result.plan,
      order: result.order,
      credits: result.nextCredits,
      paymentMethod,
      paymentMode: appEnv.paymentMode,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "购买失败" },
      { status: 500 }
    );
  }
}
