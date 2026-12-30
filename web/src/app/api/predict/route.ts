import { NextResponse } from "next/server";
import { z } from "zod";
import { predictChurn } from "@/lib/ml/predict";

const predictionSchema = z.object({
  gender: z.enum(["Male", "Female"]),
  SeniorCitizen: z.union([z.literal(0), z.literal(1)]),
  Partner: z.enum(["Yes", "No"]),
  Dependents: z.enum(["Yes", "No"]),
  tenure: z.number().min(0).max(120),
  PhoneService: z.enum(["Yes", "No"]),
  MultipleLines: z.enum(["No", "Yes", "No phone service"]),
  InternetService: z.enum(["DSL", "Fiber optic", "No"]),
  OnlineSecurity: z.enum(["No", "Yes", "No internet service"]),
  OnlineBackup: z.enum(["No", "Yes", "No internet service"]),
  DeviceProtection: z.enum(["No", "Yes", "No internet service"]),
  TechSupport: z.enum(["No", "Yes", "No internet service"]),
  StreamingTV: z.enum(["No", "Yes", "No internet service"]),
  StreamingMovies: z.enum(["No", "Yes", "No internet service"]),
  Contract: z.enum(["Month-to-month", "One year", "Two year"]),
  PaperlessBilling: z.enum(["Yes", "No"]),
  PaymentMethod: z.enum([
    "Electronic check",
    "Mailed check",
    "Bank transfer (automatic)",
    "Credit card (automatic)",
  ]),
  MonthlyCharges: z.number().min(0).max(500),
  TotalCharges: z.number().min(0).max(25000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = predictionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid customer feature payload.",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = predictChurn(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to parse JSON request body." },
      { status: 400 }
    );
  }
}
