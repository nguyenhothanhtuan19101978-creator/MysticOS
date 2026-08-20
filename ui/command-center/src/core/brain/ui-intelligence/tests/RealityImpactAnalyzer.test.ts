import { describe, expect, it } from "vitest";

import {
    RealityImpactAnalyzer,
} from "../simulation/RealityImpactAnalyzer";

import {
    RealityContextBuilder,
} from "../reality/RealityContextBuilder";

describe(
    "MCK-FAMILY-A — Reality Impact / Bí Cảnh",
    () => {

        const builder =
            new RealityContextBuilder();

        const analyzer =
            new RealityImpactAnalyzer();


        it(
            "does not report positive impact without reality evidence",
            () => {

                const reality =
                    builder.build();

                const analysis =
                    analyzer.analyze(
                        {
                            simulated: true,
                        },
                        reality,
                    );

                expect(
                    analysis.impact,
                ).toBe("UNKNOWN");

                expect(
                    analysis.realityAuthority,
                ).toBe("TEMPLE");

                expect(
                    analysis.simulationObserved,
                ).toBe(true);
            },
        );


        it(
            "reports positive impact when stable reality is preserved",
            () => {

                const reality =
                    builder.build({
                        routeId: "R-STABLE",
                        currentState: "STABLE",
                        scheduleHealth: 0.95,
                        assignmentHealth: 0.95,
                        patternConfidence: 0.95,
                        observedAt:
                            "2026-08-20T00:00:00.000Z",
                    });

                const analysis =
                    analyzer.analyze(
                        {
                            simulated: true,
                        },
                        reality,
                    );

                expect(
                    analysis.impact,
                ).toBe("POSITIVE");

                expect(
                    analysis.confidence,
                ).toBeGreaterThan(0.90);

                expect(
                    analysis.findings,
                ).toContain(
                    "Reality continuity preserved",
                );
            },
        );


        it(
            "detects degraded reality instead of assuming positive impact",
            () => {

                const reality =
                    builder.build(
                        {
                            routeId: "R-DEGRADED",
                            currentState: "DEGRADED",
                            scheduleHealth: 0.30,
                            assignmentHealth: 0.35,
                            patternConfidence: 0.40,
                            observedAt:
                                "2026-08-20T00:00:00.000Z",
                        },
                        [
                            {
                                anomalyId: "A-DEGRADED",
                                routeId: "R-DEGRADED",
                                type:
                                    "ASSIGNMENT_ANOMALY",
                                severity: "HIGH",
                                description:
                                    "Assignment degraded",
                                confidence: 0.90,
                                evidence:
                                    "Assignment mismatch",
                                detectedAt:
                                    "2026-08-20T00:00:00.000Z",
                            },
                        ],
                    );

                const analysis =
                    analyzer.analyze(
                        {
                            simulated: true,
                        },
                        reality,
                    );

                expect(
                    analysis.impact,
                ).toBe("NEGATIVE");

                expect(
                    analysis.anomalyCount,
                ).toBe(1);

                expect(
                    analysis.findings.join(" "),
                ).toContain(
                    "Reality continuity is degraded",
                );
            },
        );
    },
);
