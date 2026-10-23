import { describe, expect, it } from "vitest";

import { OperationalAssignmentRealityMapper } from "../OperationalAssignmentRealityMapper";


describe("OperationalAssignmentRealityMapper", () => {

    const mapper =
        new OperationalAssignmentRealityMapper();


    it("maps PLANNING to PLANNED", () => {

        const result =
            mapper.map({
                id: "A-001",
                domain: "LOGISTICS",
                status: "PLANNING"
            });

        expect(result).toMatchObject({
            assignmentId: "A-001",
            realityNode: "LOGISTICS",
            operationalState: "PLANNED",
            progress: 0
        });

    });


    it("maps ASSIGNED to PLANNED", () => {

        const result =
            mapper.map({
                id: "A-002",
                domain: "LOGISTICS",
                status: "ASSIGNED"
            });

        expect(result.operationalState)
            .toBe("PLANNED");

    });


    it("maps RUNNING to ACTIVE", () => {

        const result =
            mapper.map({
                id: "A-003",
                domain: "LOGISTICS",
                status: "RUNNING"
            });

        expect(result.operationalState)
            .toBe("ACTIVE");

    });


    it("maps REVIEW to ACTIVE", () => {

        const result =
            mapper.map({
                id: "A-004",
                domain: "LOGISTICS",
                status: "REVIEW"
            });

        expect(result.operationalState)
            .toBe("ACTIVE");

    });


    it("maps COMPLETED to COMPLETED", () => {

        const result =
            mapper.map({
                id: "A-005",
                domain: "LOGISTICS",
                status: "COMPLETED"
            });

        expect(result.operationalState)
            .toBe("COMPLETED");

    });


    it("preserves assignment progress", () => {

        const result =
            mapper.map({
                id: "A-006",
                domain: "LOGISTICS",
                status: "RUNNING",
                progress: 65
            });

        expect(result.progress)
            .toBe(65);

    });


    it("creates updatedAt timestamp", () => {

        const result =
            mapper.map({
                id: "A-007",
                domain: "LOGISTICS",
                status: "PLANNING"
            });

        expect(result.updatedAt)
            .toBeTruthy();

        expect(
            Number.isNaN(
                Date.parse(result.updatedAt)
            )
        ).toBe(false);

    });

});