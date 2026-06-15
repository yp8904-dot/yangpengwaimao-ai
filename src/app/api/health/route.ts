import { NextResponse } from "next/server";
import { appEnv } from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    appName: appEnv.appName,
    env: appEnv.nodeEnv,
    paymentMode: appEnv.paymentMode,
    time: new Date().toISOString(),
  });
}
