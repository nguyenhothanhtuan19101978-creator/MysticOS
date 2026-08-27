import { describe, expect, it } from "vitest";

import { OperationalAssignmentSyncEngine } from "../OperationalAssignmentSyncEngine";

import { OperationalAssignmentEvidenceBuilder } from "../evidence/OperationalAssignmentEvidenceBuilder";
import { OperationalAssignmentEvidenceStore } from "../evidence/OperationalAssignmentEvidenceStore";

import type { OperationalAssignment } from "../../../operation/assignment/OperationalAssignment";


describe("OperationalAssignmentSyncEngine", () => {

    function createAssignment(
        overrides: Partial<OperationalAssignment> = {}
    ): OperationalAssignment {

        return {

            id: "OA-001",

            journey: "Journey Alpha",

            objective: "Complete operational route",

            owner: "Founder",

            domain: "Operations",

            resource: [
                "Vehicle A"
            ],

            status: "PLANNING",

            evidenceRequired: true,

            source: "EXCEL",

            createdAt: "2026-08-27T10:00:00Z",

            updatedAt: "2026-08-27T10:00:00Z",

            ...overrides

        };

    }


    it("synchronizes valid assignments", async () => {

        const evidenceStore =
            new OperationalAssignmentEvidenceStore();

        const evidenceBuilder =
            new OperationalAssignmentEvidenceBuilder();

        const engine =
            new OperationalAssignmentSyncEngine(
                evidenceStore,
                evidenceBuilder
            );


        const assignments = [
            createAssignment(),

            createAssignment({
                id: "OA-002",
                journey: "Journey Beta"
            })
        ];


        const result =
            await engine.synchronize(assignments);


        expect(result).toEqual({

            imported: 2,

            exported: 0,

            validationPassed: true,

            evidenceCreated: true

        });


        expect(
            evidenceStore.getByAssignment("OA-001")
        ).toHaveLength(1);


        expect(
            evidenceStore.getByAssignment("OA-002")
        ).toHaveLength(1);

    });


    it("rejects an invalid assignment", async () => {

        const evidenceStore =
            new OperationalAssignmentEvidenceStore();

        const evidenceBuilder =
            new OperationalAssignmentEvidenceBuilder();

        const engine =
            new OperationalAssignmentSyncEngine(
                evidenceStore,
                evidenceBuilder
            );


        const invalidAssignment =
            createAssignment({
                id: ""
            });


        const result =
            await engine.synchronize([
                invalidAssignment
            ]);


        expect(result.validationPassed)
            .toBe(false);


        expect(result.imported)
            .toBe(0);


        expect(result.evidenceCreated)
            .toBe(false);


        expect(
            evidenceStore.getByAssignment("")
        ).toHaveLength(0);

    });


    it("creates EXCEL evidence for synchronized assignments", async () => {

        const evidenceStore =
            new OperationalAssignmentEvidenceStore();

        const evidenceBuilder =
            new OperationalAssignmentEvidenceBuilder();

        const engine =
            new OperationalAssignmentSyncEngine(
                evidenceStore,
                evidenceBuilder
            );


        await engine.synchronize([
            createAssignment()
        ]);


        const evidence =
            evidenceStore.getByAssignment("OA-001")[0];


        expect(evidence).toBeDefined();

        expect(evidence.source)
            .toBe("EXCEL");

        expect(evidence.action)
            .toBe("IMPORT");

        expect(evidence.assignmentId)
            .toBe("OA-001");

    });

});
