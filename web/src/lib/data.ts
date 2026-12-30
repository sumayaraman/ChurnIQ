import modelMetricsRaw from "@/data/model-metrics.json";
import shapDataRaw from "@/data/shap-data.json";
import sqlInsightsRaw from "@/data/sql-insights.json";
import type {
  ModelMetricsPayload,
  ShapDataPayload,
  SqlInsight,
} from "@/types/churn";

export const modelMetrics = modelMetricsRaw as ModelMetricsPayload;
export const shapData = shapDataRaw as ShapDataPayload;
export const sqlInsights = sqlInsightsRaw as SqlInsight[];
