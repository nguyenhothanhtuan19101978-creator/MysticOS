import { describe, expect, it } from "vitest";

import { OperationalAssignmentRealitySyncEngine }
    from "../OperationalAssignmentRealitySyncEngine";

import { OperationalAssignmentRealityMapper }
    from "../OperationalAssignmentRealityMapper";

import { OperationalAssignmentRealityRegistry }
    from "../OperationalAssignmentRealityRegistry";

import { OperationalAssignmentEvidenceBuilder }
    from "../../evidence/OperationalAssignmentEvidenceBuilder";

import { OperationalAssignmentEvidenceStore }
    from "../../evidence/OperationalAssignmentEvidenceStore";


describe(
    "OperationalAssignmentRealitySyncEngine",
    () => {


        it(
            "synchronizes an operational assignment into Reality",
            async () => {

                const mapper =
                    new OperationalAssignmentRealityMapper();

                const registry =
                    new OperationalAssignmentRealityRegistry();

                const evidenceBuilder =
                    new OperationalAssignmentEvidenceBuilder();

                const evidenceStore =
                    new OperationalAssignmentEvidenceStore();


                const assignment = {

                    id: "A-001",

                    journey:
                        "Route Alpha",

                    objective:
                        "Deliver",

                    owner:
                        "Founder",

                    domain:
                        "LOGISTICS",

                    resource:
                        [],

                    status:
                        "RUNNING",

                    evidenceRequired:
                        true,

                    createdAt:
                        "2026-08-27T00:00:00.000Z",

                    progress:
                        40

                };


                const state =
                    mapper.map(
                        assignment
                    );


                registry.synchronize(
                    state
                );


                const engine =
                    new OperationalAssignmentRealitySyncEngine(

                        registry,

                        evidenceBuilder,

                        evidenceStore

                    );


                const result =
                    await engine.sync(
                        "A-001"
                    );


                expect(result).toEqual({

                    assignmentId:
                        "A-001",

                    synchronized:
                        true,

                    realityUpdated:
                        true,

                    evidenceGenerated:
                        true

                });


                expect(
                    registry.getRealityState(
                        "A-001"
                    )
                ).toEqual(
                    state
                );


                const evidence =
                    evidenceStore.getByAssignment(
                        "A-001"
                    );


                expect(evidence)
                    .toHaveLength(1);


                expect(evidence[0])
                    .toMatchObject({

                        assignmentId:
                            "A-001",

                        action:
                            "REALITY_SYNCHRONIZED",

                        source:
                            "SYSTEM"

                    });


                expect(evidence[0].details)
                    .toContain(
                        "Reality synchronized"
                    );

                expect(evidence[0].details)
                    .toContain(
                        `node=${state.realityNode}`
                    );

                expect(evidence[0].details)
                    .toContain(
                        `state=${state.operationalState}`
                    );

                expect(evidence[0].details)
                    .toContain(
                        `progress=${state.progress}`
                    );

                expect(evidence[0].id)
                    .toBeTypeOf("string");

                expect(evidence[0].timestamp)
                    .toBeTypeOf("string");

            }
        );


        it(
            "does not report synchronization for an unknown assignment",
            async () => {

                const registry =
                    new OperationalAssignmentRealityRegistry();

                const evidenceBuilder =
                    new OperationalAssignmentEvidenceBuilder();

                const evidenceStore =
                    new OperationalAssignmentEvidenceStore();


                const engine =
                    new OperationalAssignmentRealitySyncEngine(

                        registry,

                        evidenceBuilder,

                        evidenceStore

                    );


                const result =
                    await engine.sync(
                        "UNKNOWN"
                    );


                expect(result).toEqual({

                    assignmentId:
                        "UNKNOWN",

                    synchronized:
                        false,

                    realityUpdated:
                        false,

                    evidenceGenerated:
                        false

                });


                expect(
                    evidenceStore.getByAssignment(
                        "UNKNOWN"
                    )
                ).toHaveLength(0);

            }
        );


        it(
            "synchronizes an existing Reality state",
            async () => {

                const mapper =
                    new OperationalAssignmentRealityMapper();

                const registry =
                    new OperationalAssignmentRealityRegistry();

                const evidenceBuilder =
                    new OperationalAssignmentEvidenceBuilder();

                const evidenceStore =
                    new OperationalAssignmentEvidenceStore();


                const assignment = {

                    id:
                        "A-002",

                    domain:
                        "LOGISTICS",

                    status:
                        "COMPLETED",

                    progress:
                        100

                };


                const state =
                    mapper.map(
                        assignment
                    );


                registry.synchronize(
                    state
                );


                const engine =
                    new OperationalAssignmentRealitySyncEngine(

                        registry,

                        evidenceBuilder,

                        evidenceStore

                    );


                const result =
                    await engine.sync(
                        "A-002"
                    );


                expect(result).toEqual({

                    assignmentId:
                        "A-002",

                    synchronized:
                        true,

                    realityUpdated:
                        true,

                    evidenceGenerated:
                        true

                });


                expect(
                    registry.getRealityState(
                        "A-002"
                    )
                ).toEqual(
                    state
                );


                const evidence =
                    evidenceStore.getByAssignment(
                        "A-002"
                    );


                expect(evidence)
                    .toHaveLength(1);


                expect(evidence[0])
                    .toMatchObject({

                        assignmentId:
                            "A-002",

                        action:
                            "REALITY_SYNCHRONIZED",

                        source:
                            "SYSTEM"

                    });


                expect(evidence[0].details)
                    .toContain(
                        "Reality synchronized"
                    );

                expect(evidence[0].details)
                    .toContain(
                        `node=${state.realityNode}`
                    );

                expect(evidence[0].details)
                    .toContain(
                        `state=${state.operationalState}`
                    );

                expect(evidence[0].details)
                    .toContain(
                        `progress=${state.progress}`
                    );

            }
        );

    }
);