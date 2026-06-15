import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listUserOrders } from "@/lib/billing";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ orders: [] });
  }

  const orders = await listUserOrders(user.id);
  return NextResponse.json({ orders });
}
