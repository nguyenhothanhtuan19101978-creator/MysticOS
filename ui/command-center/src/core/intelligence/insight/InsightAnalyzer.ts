import type { Insight } from "../query/Insight";
import type { StrategicInsight } from "./InsightType";

class InsightAnalyzer {
  analyze(insight: Insight): StrategicInsight[] {
    const results: StrategicInsight[] = [];

    if (insight.confidence >= 80) {
      results.push({
        id: crypto.randomUUID(),
        type: "opportunity",
        title: "High Confidence Knowledge",
        description: insight.summary,
        confidence: insight.confidence,
        source: "Query Engine",
        createdAt: Date.now(),
      });
    }

    if (insight.confidence < 40) {
      results.push({
        id: crypto.randomUUID(),
        type: "risk",
        title: "Low Confidence Result",
        description: "Knowledge graph contains insufficient information.",
        confidence: 75,
        source: "Insight Analyzer",
        createdAt: Date.now(),
      });
    }

    return results;
  }
}

export const insightAnalyzer = new InsightAnalyzer();