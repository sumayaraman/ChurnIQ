import modelArtifact from "@/data/model-artifact.json";
import type {
  FeatureContribution,
  PredictionInput,
  PredictionResult,
  RetentionAction,
  RiskLevel,
} from "@/types/churn";

interface ModelArtifact {
  modelName: string;
  modelType: string;
  featureNames: string[];
  featureLabels: Record<string, string>;
  numericCols: string[];
  scalerMean: number[];
  scalerScale: number[];
  coefficients: number[];
  intercept: number;
  trainFeatureMeans: number[];
  decisionThreshold: number;
  riskThresholds: { lowMax: number; highMin: number };
}

const artifact = modelArtifact as ModelArtifact;

export function getRiskLevel(probability: number): RiskLevel {
  if (probability >= artifact.riskThresholds.highMin) return "High";
  if (probability >= artifact.riskThresholds.lowMax) return "Medium";
  return "Low";
}

function sigmoid(z: number): number {
  if (z >= 0) {
    const exp = Math.exp(-z);
    return 1 / (1 + exp);
  }
  const exp = Math.exp(z);
  return exp / (1 + exp);
}

/**
 * Builds the exact 30-feature scaled vector matching D:\ChurnIQ\ChurnIQ\src\preprocessing.py
 * and dashboard/pages/prediction.py (pd.get_dummies(..., drop_first=True) + StandardScaler).
 */
export function buildFeatureVector(inputs: PredictionInput): {
  vector: number[];
  rawDisplayMap: Record<string, string>;
} {
  const rawMap: Record<string, number> = {};
  const rawDisplayMap: Record<string, string> = {};

  for (const col of artifact.featureNames) {
    rawMap[col] = 0;
  }

  rawMap["SeniorCitizen"] = inputs.SeniorCitizen ? 1 : 0;
  rawMap["tenure"] = Number(inputs.tenure);
  rawMap["MonthlyCharges"] = Number(inputs.MonthlyCharges);
  rawMap["TotalCharges"] = Number(inputs.TotalCharges);

  rawDisplayMap["SeniorCitizen"] = inputs.SeniorCitizen ? "Yes" : "No";
  rawDisplayMap["tenure"] = `${inputs.tenure} mo`;
  rawDisplayMap["MonthlyCharges"] = `$${Number(inputs.MonthlyCharges).toFixed(2)}`;
  rawDisplayMap["TotalCharges"] = `$${Number(inputs.TotalCharges).toFixed(2)}`;

  const oneHotSelections: Record<string, string> = {
    gender: inputs.gender,
    Partner: inputs.Partner,
    Dependents: inputs.Dependents,
    PhoneService: inputs.PhoneService,
    MultipleLines: inputs.MultipleLines,
    InternetService: inputs.InternetService,
    OnlineSecurity: inputs.OnlineSecurity,
    OnlineBackup: inputs.OnlineBackup,
    DeviceProtection: inputs.DeviceProtection,
    TechSupport: inputs.TechSupport,
    StreamingTV: inputs.StreamingTV,
    StreamingMovies: inputs.StreamingMovies,
    Contract: inputs.Contract,
    PaperlessBilling: inputs.PaperlessBilling,
    PaymentMethod: inputs.PaymentMethod,
  };

  for (const [prefix, value] of Object.entries(oneHotSelections)) {
    const colName = `${prefix}_${value}`;
    if (colName in rawMap) {
      rawMap[colName] = 1;
      rawDisplayMap[colName] = value;
    }
  }

  // Apply exact StandardScaler transform to ["tenure", "MonthlyCharges", "TotalCharges"]
  artifact.numericCols.forEach((col, i) => {
    rawMap[col] = (rawMap[col] - artifact.scalerMean[i]) / artifact.scalerScale[i];
  });

  const vector = artifact.featureNames.map((name) => rawMap[name] ?? 0);
  return { vector, rawDisplayMap };
}

function buildRetentionRecommendations(
  inputs: PredictionInput,
  riskLevel: RiskLevel
): RetentionAction[] {
  const actions: RetentionAction[] = [];

  if (inputs.Contract === "Month-to-month") {
    actions.push({
      title: "Incentivize annual or two-year contract",
      priority: "High",
      rationale:
        "Month-to-month accounts churn at 42.7% vs. 11.3% (one-year) and 2.8% (two-year) in the dataset.",
      action:
        "Offer a 10–15% loyalty discount or waived add-on fee to upgrade to a 12-month term.",
    });
  }

  if (inputs.tenure <= 6) {
    actions.push({
      title: "Early-tenure onboarding check-in",
      priority: "High",
      rationale:
        "Tenure is the strongest predictor in SHAP analysis; new subscribers carry elevated early churn risk.",
      action:
        "Trigger a proactive onboarding call and bill-clarity review during the first 90 days.",
    });
  }

  if (inputs.InternetService === "Fiber optic") {
    actions.push({
      title: "Review fiber pricing and service quality",
      priority: riskLevel === "High" ? "High" : "Medium",
      rationale:
        "Fiber optic customers churn at 41.9% overall — and 54.6% when combined with month-to-month contracts.",
      action:
        "Audit speed/reliability tickets and test a targeted price-lock or speed-value bundle.",
    });
  }

  if (inputs.PaymentMethod === "Electronic check") {
    actions.push({
      title: "Encourage automatic payment migration",
      priority: "Medium",
      rationale:
        "Electronic check payers churn at 45.3%, nearly triple automatic bank transfer or credit card payers (~15–17%).",
      action:
        "Offer a one-time $5–$10 bill credit for enabling automatic bank transfer or card billing.",
    });
  }

  if (
    inputs.InternetService !== "No" &&
    (inputs.OnlineSecurity === "No" || inputs.TechSupport === "No")
  ) {
    actions.push({
      title: "Bundle protective support add-ons",
      priority: "Medium",
      rationale:
        "Customers without Online Security or Tech Support show weaker stickiness and higher support friction.",
      action:
        "Provide a 3-month complimentary trial of Online Security or priority Tech Support.",
    });
  }

  if (inputs.MonthlyCharges >= 85) {
    actions.push({
      title: "Right-size high monthly spend",
      priority: "Medium",
      rationale: `Monthly charges ($${Number(inputs.MonthlyCharges).toFixed(2)}) sit well above the dataset average ($64.76).`,
      action:
        "Review unused streaming or add-on features and proactively present a better-fit plan.",
    });
  }

  if (actions.length === 0) {
    actions.push({
      title: "Maintain loyalty and periodic value check",
      priority: "Low",
      rationale:
        "This customer profile exhibits strong retention signals under the trained model.",
      action:
        "Keep in standard engagement cadence and consider annual referral or renewal perks.",
    });
  }

  return actions.slice(0, 4);
}

/**
 * Exact inference using the exported scikit-learn LogisticRegression model weights
 * and StandardScaler parameters from D:\ChurnIQ\ChurnIQ\models\.
 *
 * Parity with sklearn predict_proba is verified by scripts/verify_ml_parity.mjs.
 */
export function predictChurn(inputs: PredictionInput): PredictionResult {
  const { vector, rawDisplayMap } = buildFeatureVector(inputs);

  let logOdds = artifact.intercept;
  let baseLogOdds = artifact.intercept;
  const contributions: FeatureContribution[] = [];

  for (let i = 0; i < artifact.featureNames.length; i++) {
    const feature = artifact.featureNames[i];
    const w = artifact.coefficients[i];
    const x = vector[i];
    const meanX = artifact.trainFeatureMeans[i];

    logOdds += w * x;
    baseLogOdds += w * meanX;

    // Linear SHAP exact value in log-odds space: phi_i = w_i * (x_i - E[x_i])
    const contrib = w * (x - meanX);
    contributions.push({
      feature,
      label: artifact.featureLabels[feature] ?? feature,
      rawDisplay:
        rawDisplayMap[feature] ??
        (feature.includes("_")
          ? x === 1
            ? "Active"
            : "Not active"
          : String(x)),
      contributionLogOdds: Number(contrib.toFixed(4)),
      impactDirection:
        contrib > 0.01 ? "risk" : contrib < -0.01 ? "retention" : "neutral",
      absContribution: Math.abs(contrib),
    });
  }

  const probability = sigmoid(logOdds);
  const riskLevel = getRiskLevel(probability);

  const sorted = [...contributions].sort(
    (a, b) => b.absContribution - a.absContribution
  );

  const topRiskDrivers = contributions
    .filter((c) => c.contributionLogOdds > 0.01)
    .sort((a, b) => b.contributionLogOdds - a.contributionLogOdds)
    .slice(0, 5);

  const topRetentionDrivers = contributions
    .filter((c) => c.contributionLogOdds < -0.01)
    .sort((a, b) => a.contributionLogOdds - b.contributionLogOdds)
    .slice(0, 5);

  return {
    probability,
    probabilityPct: Number((probability * 100).toFixed(1)),
    binaryPrediction: probability >= artifact.decisionThreshold ? 1 : 0,
    riskLevel,
    logOdds: Number(logOdds.toFixed(4)),
    baseLogOdds: Number(baseLogOdds.toFixed(4)),
    modelName: artifact.modelName,
    contributions: sorted.slice(0, 10),
    topRiskDrivers,
    topRetentionDrivers,
    recommendations: buildRetentionRecommendations(inputs, riskLevel),
    isRealModel: true,
  };
}

export const MODEL_INFO = {
  modelName: artifact.modelName,
  modelType: artifact.modelType,
  featureCount: artifact.featureNames.length,
  decisionThreshold: artifact.decisionThreshold,
  riskThresholds: artifact.riskThresholds,
};
