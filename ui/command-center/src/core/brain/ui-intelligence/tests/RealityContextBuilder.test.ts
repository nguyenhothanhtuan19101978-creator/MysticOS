import { describe, expect, it } from "vitest";

import {
    RealityContextBuilder,
} from "../reality/RealityContextBuilder";



describe(
    "MCK-FAMILY-A â€” Reality Context / BÃ­ Cáº£nh",
    () => {

        it(
            "builds operational reality authority",
            () => {

                const builder =
                    new RealityContextBuilder();

                const context =
                    builder.build({
                        routeId: "R001",
                        currentState: "STABLE",
                        scheduleHealth: 0.95,
                        assignmentHealth: 0.90,
                        patternConfidence: 0.92,
                        observedAt:
                            "2026-08-20T00:00:00.000Z",
                    });

                expect(
                    context.authority,
                ).toBe("OPERATIONAL");

                expect(
                    context.operationalState?.routeId,
                ).toBe("R001");

                expect(
                    context.continuity,
                ).toBeGreaterThan(0.80);

                expect(
                    context.confidence,
                ).toBeGreaterThan(0.80);
            },
        );


        it(
            "recognizes combined operational and temple reality",
            () => {

                const builder =
                    new RealityContextBuilder();

                const context =
                    builder.build(
                        {
                            routeId: "R002",
                            currentState: "CHANGING",
                            scheduleHealth: 0.80,
                            assignmentHealth: 0.75,
                            patternConfidence: 0.78,
                            observedAt:
                                "2026-08-20T00:00:00.000Z",
                        },
                        [],
                        [
                            {
                                id: "TEMPLE-EVENT-001",
                                type: "TEMPLE_OBSERVE",
                                timestamp: Date.now(),
                                source: "SYSTEM",
                            },
                        ],
                    );

                expect(
                    context.authority,
                ).toBe("COMBINED");

                expect(
                    context.templeEvents,
                ).toHaveLength(1);
            },
        );


        it(
            "preserves anomaly information inside reality context",
            () => {

                const builder =
                    new RealityContextBuilder();

                const context =
                    builder.build(
                        {
                            routeId: "R003",
                            currentState: "DEGRADED",
                            scheduleHealth: 0.40,
                            assignmentHealth: 0.45,
                            patternConfidence: 0.50,
                            observedAt:
                                "2026-08-20T00:00:00.000Z",
                        },
                        [
                            {
                                anomalyId: "A001",
                                routeId: "R003",
                                type: "DEPARTURE_DELAY",
                                severity: "HIGH",
                                description:
                                    "Departure delayed",
                                confidence: 0.95,
                                evidence:
                                    "Observed delay",
                                detectedAt:
                                    "2026-08-20T00:00:00.000Z",
                            },
                        ],
                    );

                expect(
                    context.anomalies,
                ).toHaveLength(1);

                expect(
                    context.anomalies[0].severity,
                ).toBe("HIGH");

                expect(
                    context.continuity,
                ).toBeLessThan(0.60);
            },
        );
    },
);


