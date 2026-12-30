export type YesNo = "Yes" | "No";
export type Gender = "Male" | "Female";
export type MultiLinesOption = "No" | "Yes" | "No phone service";
export type InternetServiceOption = "DSL" | "Fiber optic" | "No";
export type InternetAddonOption = "No" | "Yes" | "No internet service";
export type ContractOption = "Month-to-month" | "One year" | "Two year";
export type PaymentMethodOption =
  | "Electronic check"
  | "Mailed check"
  | "Bank transfer (automatic)"
  | "Credit card (automatic)";
export type RiskLevel = "Low" | "Medium" | "High";

export interface CustomerRecord {
  id: string;
  gender: Gender;
  senior: number;
  partner: YesNo;
  dependents: YesNo;
  tenure: number;
  phone: YesNo;
  multiLines: MultiLinesOption;
  internet: InternetServiceOption;
  security: InternetAddonOption;
  backup: InternetAddonOption;
  protection: InternetAddonOption;
  techSupport: InternetAddonOption;
  streamTV: InternetAddonOption;
  streamMovies: InternetAddonOption;
  contract: ContractOption;
  paperless: YesNo;
  payment: PaymentMethodOption;
  monthly: number;
  total: number;
  churn: YesNo;
  prob: number;
  risk: RiskLevel;
}

export interface PredictionInput {
  gender: Gender;
  SeniorCitizen: number;
  Partner: YesNo;
  Dependents: YesNo;
  tenure: number;
  PhoneService: YesNo;
  MultipleLines: MultiLinesOption;
  InternetService: InternetServiceOption;
  OnlineSecurity: InternetAddonOption;
  OnlineBackup: InternetAddonOption;
  DeviceProtection: InternetAddonOption;
  TechSupport: InternetAddonOption;
  StreamingTV: InternetAddonOption;
  StreamingMovies: InternetAddonOption;
  Contract: ContractOption;
  PaperlessBilling: YesNo;
  PaymentMethod: PaymentMethodOption;
  MonthlyCharges: number;
  TotalCharges: number;
}

export interface FeatureContribution {
  feature: string;
  label: string;
  rawDisplay: string;
  contributionLogOdds: number;
  impactDirection: "risk" | "retention" | "neutral";
  absContribution: number;
}

export interface RetentionAction {
  title: string;
  priority: "High" | "Medium" | "Low";
  rationale: string;
  action: string;
}

export interface PredictionResult {
  probability: number;
  probabilityPct: number;
  binaryPrediction: 0 | 1;
  riskLevel: RiskLevel;
  logOdds: number;
  baseLogOdds: number;
  modelName: string;
  contributions: FeatureContribution[];
  topRiskDrivers: FeatureContribution[];
  topRetentionDrivers: FeatureContribution[];
  recommendations: RetentionAction[];
  isRealModel: true;
}

export interface ModelComparisonRow {
  model: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  rocAuc: number;
  isBest: boolean;
}

export interface DatasetSummary {
  totalCustomers: number;
  churnedCustomers: number;
  retainedCustomers: number;
  churnRatePct: number;
  retentionRatePct: number;
  avgMonthlyCharges: number;
  avgTenureMonths: number;
  monthlyRevenueLostToChurn: number;
  mtmFiberCount: number;
  mtmFiberChurnRatePct: number;
  featureCountRaw: number;
  featureCountEncoded: number;
  trainSize: number;
  testSize: number;
  trainChurnPct: number;
  testChurnPct: number;
  missingTotalChargesImputed: number;
}

export interface ConfusionMatrixData {
  tn: number;
  fp: number;
  fn: number;
  tp: number;
}

export interface RocCurveData {
  auc: number;
  points: { fpr: number; tpr: number }[];
}

export interface ModelMetricsPayload {
  bestModelName: string;
  selectionCriterion: string;
  decisionThreshold: number;
  datasetSummary: DatasetSummary;
  models: ModelComparisonRow[];
  confusionMatrices: Record<string, ConfusionMatrixData>;
  rocCurves: Record<string, RocCurveData>;
  classificationReport: {
    noChurn: { precision: number; recall: number; f1: number; support: number };
    churn: { precision: number; recall: number; f1: number; support: number };
  };
}

export interface ShapImportanceItem {
  feature: string;
  label: string;
  meanAbsShap: number;
  meanShap: number;
  coefficient: number;
  direction: "increases" | "decreases" | "mixed";
}

export interface ShapBeeswarmFeature {
  feature: string;
  label: string;
  meanAbsShap: number;
  points: { shap: number; normVal: number; rawVal: number; jitter: number }[];
}

export interface ShapWaterfallItem {
  feature: string;
  label: string;
  encodedValue: number;
  shapValue: number;
  start: number;
  end: number;
}

export interface ShapDataPayload {
  method: string;
  sampleCount: number;
  backgroundCount: number;
  baseValue: number;
  globalImportance: ShapImportanceItem[];
  summaryBeeswarm: ShapBeeswarmFeature[];
  individualExample: {
    customerID: string;
    testRowIndex: number;
    actualChurn: string;
    predictedProb: number;
    baseValue: number;
    contract: string;
    internetService: string;
    paymentMethod: string;
    tenure: number;
    monthlyCharges: number;
    totalCharges: number;
    waterfall: ShapWaterfallItem[];
    otherShapSum: number;
  };
}

export interface SqlInsight {
  label: string;
  query: string;
  rows: Record<string, string | number>[];
}
