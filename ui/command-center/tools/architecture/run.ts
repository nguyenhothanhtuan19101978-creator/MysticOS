/**
 * MysticOS Architecture Analyzer
 *
 * MCK-019.C.6.6.1.1
 *
 * Pipeline:
 * DependencyScanner -> ImportGraph -> CircularDetector / LayerValidator
 * -> GovernanceResolver -> ArchitectureReport -> ArchitectureIntelligenceRunner
 * -> ArchitectureBaseline -> RegressionGuard
 */

import { DependencyScanner } from "./DependencyScanner";
import { CircularDetector } from "./CircularDetector";
import { LayerValidator } from "./LayerValidator";
import { ArchitectureReport } from "./ArchitectureReport";
import { ArchitectureBaselineManager } from "./ArchitectureBaseline";
import { RegressionGuard } from "./RegressionGuard";
import { ArchitectureIntelligenceRunner } from "./ArchitectureIntelligenceRunner";
import { GovernanceResolver } from "./governance/GovernanceResolver";
import { ViolationIdentityMapper } from "./governance/ViolationIdentityMapper";

console.log("🚀 MysticOS Architecture Analysis Started");

// Dependency scan
const scanner = new DependencyScanner();
const graph = scanner.scan({ root: "src" });
console.log(`Files scanned: ${graph.getNodes().length}`);

// Circular detection
const circularReport = new CircularDetector(graph).detect();
console.log(`Cycles found: ${circularReport.cycles.length}`);

// Layer validation
const layerReport = new LayerValidator(graph).validate();
console.log(`Layer violations: ${layerReport.violations.length}`);

// Governance evaluation preserves raw evidence and classifies only exact
// approved edges. Unapproved identities remain effective violations.
const identities = new ViolationIdentityMapper().mapMany(layerReport.violations);
const governanceResolver = new GovernanceResolver();
const governance = {
    effectiveViolations: governanceResolver.filter(identities),
    approvedViolations: identities.filter(violation => governanceResolver.isApproved(violation)),
};

// Architecture report
const architectureReport = ArchitectureReport.generate(
    graph,
    circularReport,
    layerReport,
    governance,
);
console.log("✅ Architecture Report Generated");

// Architecture intelligence
const intelligence = ArchitectureIntelligenceRunner.run(architectureReport);
console.log("🧠 Architecture Intelligence Generated");
console.log(`Health Score: ${intelligence.score.score}/100`);
console.log(`Health Status: ${intelligence.score.health}`);
console.log(`Risk Level: ${intelligence.risk.level}`);
console.log(`Trend: ${intelligence.trend.direction}`);
console.log("🧬 Architecture Evolution Generated");
console.log(`Evolution: ${intelligence.evolution.direction}`);
console.log(`Score Change: ${intelligence.evolution.scoreChange}`);
console.log(`Stability: ${intelligence.evolution.stability}`);

// Architecture baseline retains raw violation counts for historical
// comparability; governance classifications are additional evidence.
const baselineManager = new ArchitectureBaselineManager();
const metrics = {
    filesScanned: architectureReport.summary.files,
    cycles: architectureReport.summary.cycles,
    layerViolations: architectureReport.summary.violations,
};

const baseline = baselineManager.loadBaseline();
if (!baseline) {
    baselineManager.createBaseline(metrics);
    console.log("📌 Architecture Baseline Created");
} else {
    const comparison = baselineManager.compare(metrics);
    console.log(`Architecture Baseline Status: ${comparison.status}`);
    if (comparison.differences.length > 0) {
        console.log("Architecture Differences:");
        comparison.differences.forEach(difference => console.log("- " + difference));
    }
}

// Regression guard
const regressionGuard = new RegressionGuard();
const regressionResult = regressionGuard.evaluate(metrics);
console.log("🛡️ Regression Guard");
console.log(`Status: ${regressionResult.status}`);

if (regressionResult.reasons.length > 0) {
    console.log("Reasons:");
    regressionResult.reasons.forEach(reason => console.log("- " + reason));
}

if (regressionResult.status === "BLOCK") {
    console.error("❌ Architecture Regression Detected");
    process.exitCode = 1;
} else {
    console.log("✅ Architecture Governance Passed");
}
