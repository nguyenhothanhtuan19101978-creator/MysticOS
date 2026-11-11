import { describe, expect, it } from "vitest";

import {
    OperationalAssignmentSyncEngine
} from "./OperationalAssignmentSyncEngine";


describe(
    "OperationalAssignmentSyncEngine",
    () => {

        it(
            "imports Excel rows into the store",
            () => {

                const engine =
                    new OperationalAssignmentSyncEngine();

                engine.sync([
                    {
                        id: "OA-001",
                        journey: "Founder Journey",
                        objective: "Validate exchange",
                        owner: "Founder",
                        domain: "DATA_EXCHANGE",
                        resource: "Excel,Repository",
                        status: "PLANNING"
                    }
                ]);


                expect(
                    engine.getStore().getAll()
                ).toHaveLength(1);


                expect(
                    engine.getStore().getById("OA-001")
                ).toMatchObject({

                    id: "OA-001",

                    objective:
                        "Validate exchange",

                    source:
                        "EXCEL"

                });

            }
        );


        it(
            "replaces the store with the latest Excel snapshot",
            () => {

                const engine =
                    new OperationalAssignmentSyncEngine();


                engine.sync([
                    {
                        id: "OA-001",
                        journey: "Founder Journey",
                        objective: "First",
                        owner: "Founder",
                        domain: "DATA_EXCHANGE",
                        resource: "Excel",
                        status: "PLANNING"
                    }
                ]);


                engine.sync([
                    {
                        id: "OA-002",
                        journey: "Founder Journey",
                        objective: "Second",
                        owner: "Founder",
                        domain: "DATA_EXCHANGE",
                        resource: "Repository",
                        status: "RUNNING"
                    }
                ]);


                expect(
                    engine.getStore().getAll()
                ).toHaveLength(1);


                expect(
                    engine.getStore().getById("OA-001")
                ).toBeUndefined();


                expect(
                    engine.getStore().getById("OA-002")
                ).toBeDefined();

            }
        );


        it(
            "returns the imported snapshot and count",
            () => {

                const engine =
                    new OperationalAssignmentSyncEngine();


                const result =
                    engine.sync([
                        {
                            id: "OA-001",
                            journey: "Journey A",
                            objective: "Objective A",
                            owner: "Founder",
                            domain: "DATA_EXCHANGE",
                            resource: "Excel",
                            status: "PLANNING"
                        },
                        {
                            id: "OA-002",
                            journey: "Journey B",
                            objective: "Objective B",
                            owner: "Founder",
                            domain: "DATA_EXCHANGE",
                            resource: "Repository",
                            status: "RUNNING"
                        }
                    ]);


                expect(
                    result.count
                ).toBe(2);


                expect(
                    result.imported
                ).toHaveLength(2);


                expect(
                    result.imported.map(
                        assignment =>
                            assignment.id
                    )
                ).toEqual([
                    "OA-001",
                    "OA-002"
                ]);

            }
        );


        it(
            "supports an empty Excel snapshot",
            () => {

                const engine =
                    new OperationalAssignmentSyncEngine();


                engine.sync([
                    {
                        id: "OA-001",
                        journey: "Founder Journey",
                        objective: "Existing",
                        owner: "Founder",
                        domain: "DATA_EXCHANGE",
                        resource: "Excel",
                        status: "PLANNING"
                    }
                ]);


                const result =
                    engine.sync([]);


                expect(
                    result.count
                ).toBe(0);


                expect(
                    result.imported
                ).toEqual([]);


                expect(
                    engine.getStore().getAll()
                ).toEqual([]);

            }
        );


        it("exposes read-only store views instead of mutation APIs", () => {
            const engine = new OperationalAssignmentSyncEngine();
            const assignmentView = engine.getStore();
            const evidenceView = engine.getEvidenceStore();
            const realityView = engine.getRealityRegistry();

            expect("replaceAll" in assignmentView).toBe(false);
            expect("upsert" in assignmentView).toBe(false);
            expect("append" in evidenceView).toBe(false);
            expect("replaceAll" in evidenceView).toBe(false);
            expect("synchronize" in realityView).toBe(false);
            expect("replaceAll" in realityView).toBe(false);
        });


    }
);
