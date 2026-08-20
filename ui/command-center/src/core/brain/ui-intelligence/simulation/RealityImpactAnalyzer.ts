import type {
    RealityContext,
} from "../reality/RealityContextContract";

export type RealityImpact =
    | "POSITIVE"
    | "NEUTRAL"
    | "NEGATIVE"
    | "UNKNOWN";

export interface RealityImpactAnalysis {

    impact: RealityImpact;

    confidence: number;

    continuity: number;

    findings: string[];

    realityAuthority:
        RealityContext["authority"];

    anomalyCount: number;

    simulationObserved: boolean;
}

export class RealityImpactAnalyzer {

    analyze(
        simulation: unknown,
        reality: RealityContext,
    ): RealityImpactAnalysis {

        const findings: string[] = [];

        const simulationObserved =
            simulation !== undefined &&
            simulation !== null;

        const continuity =
            reality.continuity;

        const anomalyCount =
            reality.anomalies.length;

        if (continuity >= 0.85) {
            findings.push(
                "Reality continuity preserved",
            );
        } else if (continuity >= 0.60) {
            findings.push(
                "Reality continuity is changing",
            );
        } else {
            findings.push(
                "Reality continuity is degraded",
            );
        }

        if (anomalyCount === 0) {
            findings.push(
                "No operational anomalies observed",
            );
        } else {
            findings.push(
                `${anomalyCount} operational anomaly(s) observed`,
            );
        }

        if (reality.templeEvents.length > 0) {
            findings.push(
                "Temple reality events are present",
            );
        }

        if (simulationObserved) {
            findings.push(
                "Simulation result successfully observed against reality",
            );
        }

        const confidence =
            Math.max(
                0,
                Math.min(
                    1,
                    (
                        reality.confidence +
                        continuity
                    ) / 2,
                ),
            );

        let impact: RealityImpact;

        if (continuity >= 0.85 && confidence >= 0.80) {
            impact = "POSITIVE";
        } else if (continuity >= 0.60 && confidence >= 0.60) {
            impact = "NEUTRAL";
        } else if (continuity > 0) {
            impact = "NEGATIVE";
        } else {
            impact = "UNKNOWN";
        }

        return {
            impact,
            confidence,
            continuity,
            findings,
            realityAuthority:
                reality.authority,
            anomalyCount,
            simulationObserved,
        };
    }
}