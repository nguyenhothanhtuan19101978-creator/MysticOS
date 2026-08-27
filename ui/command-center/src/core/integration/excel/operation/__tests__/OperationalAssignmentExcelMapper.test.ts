import { describe, expect, it } from "vitest";

import { OperationalAssignmentExcelMapper } from "../OperationalAssignmentExcelMapper";

import type { OperationalAssignment } from "../../../../operation/assignment/OperationalAssignment";
import type { OperationalAssignmentExcelRow } from "../contracts/OperationalAssignmentExcelContract";


describe("OperationalAssignmentExcelMapper", () => {

    const mapper = new OperationalAssignmentExcelMapper();


    it("maps OperationalAssignment to Excel row", () => {

        const assignment: OperationalAssignment = {

            id: "OA-001",

            journey: "Journey Alpha",

            objective: "Complete operational route",

            owner: "Founder",

            domain: "Operations",

            resource: [
                "Vehicle A",
                "Driver A"
            ],

            status: "PLANNING",

            evidenceRequired: true,

            source: "FOUNDER_UI",

            createdAt: "2026-08-27T10:00:00Z",

            updatedAt: "2026-08-27T10:30:00Z"

        };


        const row =
            mapper.mapToRow(assignment);


        expect(row).toEqual({

            id: "OA-001",

            journey: "Journey Alpha",

            objective: "Complete operational route",

            owner: "Founder",

            domain: "Operations",

            resource: "Vehicle A,Driver A",

            status: "PLANNING"

        });

    });


    it("maps Excel row to OperationalAssignment", () => {

        const row: OperationalAssignmentExcelRow = {

            id: "OA-002",

            journey: "Journey Beta",

            objective: "Execute route",

            owner: "Operator",

            domain: "Logistics",

            resource: "Vehicle B,Driver B",

            status: "ASSIGNED"

        };


        const assignment =
            mapper.mapFromRow(row);


        expect(assignment).toEqual({

            id: "OA-002",

            journey: "Journey Beta",

            objective: "Execute route",

            owner: "Operator",

            domain: "Logistics",

            resource: [
                "Vehicle B",
                "Driver B"
            ],

            status: "ASSIGNED",

            evidenceRequired: false,

            source: "EXCEL",

            createdAt: expect.any(String),

            updatedAt: expect.any(String)

        });

    });


    it("rejects an invalid operational status", () => {

        const row: OperationalAssignmentExcelRow = {

            id: "OA-003",

            journey: "Journey Gamma",

            objective: "Execute route",

            owner: "Operator",

            domain: "Logistics",

            resource: "Vehicle C",

            status: "INVALID_STATUS"

        };


        expect(() =>
            mapper.mapFromRow(row)
        ).toThrow();

    });


});
