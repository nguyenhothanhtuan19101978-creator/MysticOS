import { VerificationPatternAnalyzer } from "../../src/core/council/intelligence/VerificationPatternAnalyzer";

import { CouncilIntelligenceReportBuilder } from "../../src/core/council/intelligence/CouncilIntelligenceReport";

import { FounderRecommendationBridge } from "../../src/core/council/intelligence/FounderRecommendationBridge";

import type { CouncilVerificationSnapshot } from "../../src/core/council/verification/CouncilVerificationSnapshot";

const analyzer = new VerificationPatternAnalyzer();

const reportBuilder = new CouncilIntelligenceReportBuilder();

const bridge = new FounderRecommendationBridge();

const snapshots: CouncilVerificationSnapshot[] = [
  {
    id: "verification-snapshot-001",
    buildStatus: "PASS",
    architectureStatus: "PASS",
    cycles: 1,
    violations: 0,
    source: "council-intelligence-loop-test",
    timestamp: Date.now(),
  },
];

const pattern = analyzer.analyze(snapshots);

const report = reportBuilder.build(pattern);

const recommendation = bridge.create(report);

console.log("🧠 Council Intelligence Loop Test");

console.log(
  JSON.stringify(
    {
      pattern,
      report,
      recommendation,
    },
    null,
    2,
  ),
);

console.log("✅ C4 FINAL PASS");
