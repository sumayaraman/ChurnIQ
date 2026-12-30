import { NextResponse } from "next/server";
import { modelMetrics, sqlInsights } from "@/lib/data";

export async function GET() {
  return NextResponse.json({
    metrics: modelMetrics,
    sqlInsights,
  });
}
