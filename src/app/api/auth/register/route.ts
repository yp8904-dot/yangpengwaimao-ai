import { NextRequest, NextResponse } from "next/server";
import { createSession, registerUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const password = String(body.password ?? "").trim();
    const companyName = String(body.companyName ?? "").trim();

    if (name.length < 2) {
      return NextResponse.json({ error: "名称至少 2 个字" }, { status: 400 });
    }
    if (!email.includes("@")) {
      return NextResponse.json({ error: "请输入正确邮箱" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "密码至少 6 位" }, { status: 400 });
    }

    const user = await registerUser({ name, email, password, companyName });
    await createSession(user.id);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        companyName: user.companyName,
        plan: user.plan,
        credits: user.credits,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "注册失败" },
      { status: 500 }
    );
  }
}
