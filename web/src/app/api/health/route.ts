import { NextResponse } from "next/server";
import { MODEL_INFO } from "@/lib/ml/predict";
import { modelMetrics } from "@/lib/data";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "ChurnIQ",
    inferenceMode: "native_exported_sklearn_weights",
    model: MODEL_INFO,
    datasetRows: modelMetrics.datasetSummary.totalCustomers,
  });
}
