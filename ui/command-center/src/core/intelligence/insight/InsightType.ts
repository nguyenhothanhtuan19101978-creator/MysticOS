export type InsightType =
  | "performance"
  | "risk"
  | "opportunity"
  | "trend"
  | "anomaly";

export interface StrategicInsight {
  id: string;

  type: InsightType;

  title: string;

  description: string;

  confidence: number;

  source: string;

  createdAt: number;
}