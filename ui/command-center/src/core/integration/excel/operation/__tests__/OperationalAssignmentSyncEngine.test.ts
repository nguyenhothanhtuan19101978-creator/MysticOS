import { describe, expect, it } from "vitest";

import { OperationalAssignmentSyncEngine }
    from "../OperationalAssignmentSyncEngine";

import { OperationalAssignmentEvidenceBuilder }
    from "../evidence/OperationalAssignmentEvidenceBuilder";

import { OperationalAssignmentEvidenceStore }
    from "../evidence/OperationalAssignmentEvidenceStore";

import { OperationalAssignmentRealityMapper }
    from "../reality/OperationalAssignmentRealityMapper";

import { OperationalAssignmentRealityRegistry }
    from "../reality/OperationalAssignmentRealityRegistry";

import { OperationalAssignmentRealitySyncEngine }
    from "../reality/OperationalAssignmentRealitySyncEngine";

import type { OperationalAssignment }
    from "../../../../operation/assignment/OperationalAssignment";


describe("OperationalAssignmentSyncEngine", () => {


    function createAssignment(
        overrides: Partial<OperationalAssignment> = {}
    ): OperationalAssignment {

        return {

            id:
                "OA-001",

            journey:
                "Journey Alpha",

            objective:
                "Complete operational route",

            owner:
                "Founder",

            domain:
                "Operations",

            resource: [
                "Vehicle A"
            ],

            status:
                "PLANNING",

            evidenceRequired:
                true,

            source:
                "EXCEL",

            createdAt:
                "2026-08-27T10:00:00Z",

            updatedAt:
                "2026-08-27T10:00:00Z",

            ...overrides

        };

    }


    function createEngine() {

    const evidenceStore =
        new OperationalAssignmentEvidenceStore();

    const evidenceBuilder =
        new OperationalAssignmentEvidenceBuilder();

    const realityMapper =
        new OperationalAssignmentRealityMapper();

    const realityRegistry =
        new OperationalAssignmentRealityRegistry();

    const realitySyncEngine =
        new OperationalAssignmentRealitySyncEngine(
            realityRegistry,
            evidenceBuilder,
            evidenceStore
        );

    const engine =
        new OperationalAssignmentSyncEngine(

            evidenceStore,

            evidenceBuilder,

            realityMapper,

            realityRegistry,

            realitySyncEngine

        );

    return {

        engine,

        evidenceStore,

        evidenceBuilder,

        realityMapper,

        realityRegistry,

        realitySyncEngine

    };

}


    it(
        "synchronizes valid assignments",
        async () => {

            const {

                engine,

                evidenceStore

            } = createEngine();


            const assignments = [

                createAssignment(),

                createAssignment({

                    id:
                        "OA-002",

                    journey:
                        "Journey Beta"

                })

            ];


            const result =
                await engine.synchronize(
                    assignments
                );


            expect(result).toEqual({

                imported:
                    2,

                exported:
                    0,

                validationPassed:
                    true,

                evidenceCreated:
                    true

            });


            const oa001Evidence =
                evidenceStore.getByAssignment(
                    "OA-001"
                );


            const oa002Evidence =
                evidenceStore.getByAssignment(
                    "OA-002"
                );


            expect(
                oa001Evidence
            ).toHaveLength(2);


            expect(
                oa002Evidence
            ).toHaveLength(2);


            expect(
                oa001Evidence.some(
                    evidence =>
                        evidence.action === "IMPORT"
                )
            ).toBe(true);


            expect(
                oa001Evidence.some(
                    evidence =>
                        evidence.action ===
                        "REALITY_SYNCHRONIZED"
                )
            ).toBe(true);


            expect(
                oa002Evidence.some(
                    evidence =>
                        evidence.action === "IMPORT"
                )
            ).toBe(true);


            expect(
                oa002Evidence.some(
                    evidence =>
                        evidence.action ===
                        "REALITY_SYNCHRONIZED"
                )
            ).toBe(true);

        }
    );


    it(
        "rejects an invalid assignment",
        async () => {

            const {

                engine,

                evidenceStore,

                realityRegistry

            } = createEngine();


            const invalidAssignment =
                createAssignment({

                    id:
                        ""

                });


            const result =
                await engine.synchronize([

                    invalidAssignment

                ]);


            expect(
                result.validationPassed
            ).toBe(false);


            expect(
                result.imported
            ).toBe(0);


            expect(
                result.evidenceCreated
            ).toBe(false);


            expect(
                evidenceStore.getByAssignment(
                    ""
                )
            ).toHaveLength(0);


            expect(
                realityRegistry.getRealityState(
                    ""
                )
            ).toBeUndefined();

        }
    );


    it(
        "creates EXCEL evidence for synchronized assignments",
        async () => {

            const {

                engine,

                evidenceStore

            } = createEngine();


            await engine.synchronize([

                createAssignment()

            ]);


            const evidence =
                evidenceStore.getByAssignment(
                    "OA-001"
                );


            const excelEvidence =
                evidence.find(
                    item =>
                        item.action === "IMPORT"
                );


            expect(
                excelEvidence
            ).toBeDefined();


            expect(
                excelEvidence?.source
            ).toBe("EXCEL");


            expect(
                excelEvidence?.action
            ).toBe("IMPORT");


            expect(
                excelEvidence?.assignmentId
            ).toBe("OA-001");

        }
    );


    it(
        "synchronizes valid assignments into Reality",
        async () => {

            const {

                engine,

                evidenceStore,

                realityMapper,

                realityRegistry

            } = createEngine();


            const assignment =
                createAssignment({

                    id:
                        "OA-003",

                    status:
                        "RUNNING"

                });


            const expectedRealityState =
                realityMapper.map(
                    assignment
                );


            const result =
                await engine.synchronize([

                    assignment

                ]);


            expect(result).toEqual({

                imported:
                    1,

                exported:
                    0,

                validationPassed:
                    true,

                evidenceCreated:
                    true

            });


            const actualRealityState =
    realityRegistry.getRealityState(
        "OA-003"
    );

expect(actualRealityState)
    .toBeDefined();

expect(actualRealityState)
    .toMatchObject({
        assignmentId:
            "OA-003",

        realityNode:
            expectedRealityState.realityNode,

        operationalState:
            expectedRealityState.operationalState,

        progress:
            expectedRealityState.progress
    });

expect(actualRealityState?.updatedAt)
    .toBeTypeOf("string");


            const evidence =
                evidenceStore.getByAssignment(
                    "OA-003"
                );


            expect(
                evidence
            ).toHaveLength(2);


            const excelEvidence =
                evidence.find(
                    item =>
                        item.action === "IMPORT"
                );


            const realityEvidence =
                evidence.find(
                    item =>
                        item.action ===
                        "REALITY_SYNCHRONIZED"
                );


            expect(
                excelEvidence
            ).toBeDefined();


            expect(
                excelEvidence?.source
            ).toBe("EXCEL");


            expect(
                realityEvidence
            ).toBeDefined();


            expect(
                realityEvidence?.source
            ).toBe("SYSTEM");


            expect(
                realityEvidence?.assignmentId
            ).toBe("OA-003");


            expect(
                realityEvidence?.details
            ).toContain(
                "Reality synchronized"
            );


            expect(
                realityEvidence?.details
            ).toContain(
                `node=${expectedRealityState.realityNode}`
            );


            expect(
                realityEvidence?.details
            ).toContain(
                `state=${expectedRealityState.operationalState}`
            );


            expect(
                realityEvidence?.details
            ).toContain(
                `progress=${expectedRealityState.progress}`
            );

        }
    );

});
