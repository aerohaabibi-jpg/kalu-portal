import { getDeliveryFee } from "@/lib/data";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ delivery_fee_lkr: await getDeliveryFee() });
}
