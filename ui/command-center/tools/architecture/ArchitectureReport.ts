/**

* MysticOS Architecture Analyzer
*
* ArchitectureReport
*
* Aggregates architecture analysis
* results into final report.
  */

import {
ImportGraph
} from "./ImportGraph";

import {
CircularReport
} from "./CircularDetector";

import {
LayerReport
} from "./LayerValidator";

import type {
LayerViolationIdentity
} from "./governance/GovernanceResolver";

export interface Hotspot {
file: string;
incoming: number;
outgoing: number;
risk: string;
}

export interface ArchitectureReportData {
summary: {
files: number;
imports: number;
cycles: number;
governance: {
    evaluated: boolean;
};
    /**
     * Raw layer violation count.
     * Preserved for backward compatibility and auditing.
     */
    violations: number;
};

hotspots: Hotspot[];

cycles: string[][];

/**
 * Raw layer violations.
 * Preserved for existing consumers.
 */
layerViolations: LayerReport["violations"];

/**
 * Layer violations remaining after governance approvals.
 */
effectiveLayerViolations: LayerViolationIdentity[];

/**
 * Exact layer violations approved by governance.
 */
approvedLayerViolations: LayerViolationIdentity[];
governance: {
    evaluated: boolean;
};

}

export class ArchitectureReport {

/**
 * Generate complete report.
 *
 * The optional governance argument preserves compatibility
 * with existing three-argument callers.
 */
static generate(
    graph: ImportGraph,
    circular: CircularReport,
    layers: LayerReport,
    
    governance?: {
        effectiveViolations: LayerViolationIdentity[];
        approvedViolations: LayerViolationIdentity[];
    }
): ArchitectureReportData {

    return {
        summary: {
            files:
                graph.getNodes().length,

            imports:
                this.countImports(graph),

            cycles:
                circular.cycles.length,

            // Keep the raw violation count unchanged.
            violations:
                layers.violations.length
        },

        hotspots:
            this.calculateHotspots(graph),

        cycles:
            circular.cycles,

        // Preserve raw evidence for existing consumers.
        layerViolations:
            layers.violations,

        // Governance results are reported separately.
        effectiveLayerViolations:
            governance?.effectiveViolations ?? [],

               approvedLayerViolations:
            governance?.approvedViolations ?? [],

        governance: {
            evaluated: governance !== undefined
        }
    };
}

/**
 * Count dependency edges.
 */
private static countImports(
    graph: ImportGraph
): number {

    let total = 0;

    for (const node of graph.getNodes()) {
        total += node.imports.size;
    }

    return total;
}

/**
 * Detect dependency hotspots.
 */
private static calculateHotspots(
    graph: ImportGraph
): Hotspot[] {

    return graph
        .getNodes()
        .map(node => {

            const incoming =
                graph.getDependentCount(node.id);

            const outgoing =
                graph.getDependencyCount(node.id);

            let risk = "LOW";

            if (
                incoming > 10 ||
                outgoing > 10
            ) {
                risk = "HIGH";
            } else if (
                incoming > 5 ||
                outgoing > 5
            ) {
                risk = "MEDIUM";
            }

            return {
                file: node.id,
                incoming,
                outgoing,
                risk
            };
        })
        .sort(
            (a, b) =>
                (b.incoming + b.outgoing) -
                (a.incoming + a.outgoing)
        )
        .slice(0, 20);
}


}
