/**
 * MysticOS Architecture Analyzer
 *
 * ArchitectureRunner
 *
 * Main execution pipeline.
 */

import fs from "fs";
import path from "path";
import { DependencyScanner } from "./DependencyScanner";
import { CircularDetector } from "./CircularDetector";
import { LayerValidator } from "./LayerValidator";
import { ArchitectureReport } from "./ArchitectureReport";
import { GovernanceResolver } from "./governance/GovernanceResolver";
import { ViolationIdentityMapper } from "./governance/ViolationIdentityMapper";

export interface RunnerOptions {
    source: string;
    output?: string;
}

export class ArchitectureRunner {
    run(options: RunnerOptions) {
        const output = options.output ?? "architecture-report.json";

        console.log("🚀 MysticOS Architecture Analysis Started");

        const scanner = new DependencyScanner();
        const graph = scanner.scan({ root: options.source });
        console.log(`Files scanned: ${graph.getNodes().length}`);

        const circular = new CircularDetector(graph).detect();
        console.log(`Cycles found: ${circular.cycles.length}`);

        const layers = new LayerValidator(graph).validate();
        console.log(`Layer violations: ${layers.violations.length}`);

        // Map raw layer evidence to stable identities, then resolve exact,
        // edge-scoped approvals. Keep both result sets in the report.
        const identities = new ViolationIdentityMapper().mapMany(layers.violations);
        const resolver = new GovernanceResolver();
        const governance = {
            effectiveViolations: resolver.filter(identities),
            approvedViolations: identities.filter(violation => resolver.isApproved(violation)),
        };

        const report = ArchitectureReport.generate(
            graph,
            circular,
            layers,
            governance,
        );

        fs.writeFileSync(
            path.resolve(output),
            JSON.stringify(report, null, 4),
            "utf8",
        );

        console.log("✅ Architecture Report Generated");
        return report;
    }
}
