import { describe, expect, it } from "vitest";

import { OperationalAssignmentRealityRegistry }
    from "../OperationalAssignmentRealityRegistry";


describe("OperationalAssignmentRealityRegistry", () => {

    it("stores and retrieves a reality state", () => {

        const registry =
            new OperationalAssignmentRealityRegistry();

        const state = {
            assignmentId: "A-001",
            realityNode: "LOGISTICS",
            operationalState: "PLANNED" as const,
            progress: 0,
            updatedAt: "2026-08-27T00:00:00.000Z"
        };

        registry.synchronize(state);

        expect(
            registry.getRealityState("A-001")
        ).toEqual(state);

    });


    it("updates an existing assignment instead of duplicating it", () => {

        const registry =
            new OperationalAssignmentRealityRegistry();

        const initialState = {
            assignmentId: "A-001",
            realityNode: "LOGISTICS",
            operationalState: "PLANNED" as const,
            progress: 0,
            updatedAt: "2026-08-27T00:00:00.000Z"
        };

        const updatedState = {
            assignmentId: "A-001",
            realityNode: "LOGISTICS",
            operationalState: "ACTIVE" as const,
            progress: 50,
            updatedAt: "2026-08-27T01:00:00.000Z"
        };

        registry.synchronize(initialState);
        registry.synchronize(updatedState);

        expect(
            registry.getRealityState("A-001")
        ).toEqual(updatedState);

    });


    it("returns undefined for an unknown assignment", () => {

        const registry =
            new OperationalAssignmentRealityRegistry();

        expect(
            registry.getRealityState("UNKNOWN")
        ).toBeUndefined();

    });

    it("isolates registry state from input and returned object mutations", () => {
        const registry = new OperationalAssignmentRealityRegistry();
        const input = {
            assignmentId: "A-ISOLATED",
            realityNode: "LOGISTICS",
            operationalState: "PLANNED" as const,
            progress: 10,
            updatedAt: "2026-08-27T00:00:00.000Z"
        };

        registry.synchronize(input);
        input.progress = 99;

        const returned = registry.getRealityState("A-ISOLATED")!;
        returned.progress = 75;
        const listed = registry.getAll()[0];
        listed.progress = 50;

        expect(registry.getRealityState("A-ISOLATED")?.progress).toBe(10);
    });

});
