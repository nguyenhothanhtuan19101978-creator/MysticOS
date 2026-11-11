import { describe, expect, it } from "vitest";

import { OperationalAssignmentStore } from "../OperationalAssignmentStore";
import type { OperationalAssignment } from "../OperationalAssignment";

const createAssignment = (
    id: string
): OperationalAssignment => ({
    id,
    journey: "Founder Journey",
    objective: `Objective ${id}`,
    owner: "Founder",
    domain: "DATA_EXCHANGE",
    resource: ["Excel", "Repository"],
    status: "PLANNING",
    evidenceRequired: false,
    source: "EXCEL",
    createdAt: "2026-08-27T10:00:00Z",
    updatedAt: "2026-08-27T10:00:00Z",
});

describe(
    "OperationalAssignmentStore",
    () => {

        it("starts empty", () => {
            const store =
                new OperationalAssignmentStore();

            expect(store.getAll()).toEqual([]);
        });


        it("returns all assignments", () => {
            const store =
                new OperationalAssignmentStore();

            const first =
                createAssignment("OA-001");

            const second =
                createAssignment("OA-002");

            store.replaceAll([
                first,
                second,
            ]);

            expect(store.getAll()).toEqual([
                first,
                second,
            ]);
        });


        it("gets an assignment by id", () => {
            const store =
                new OperationalAssignmentStore();

            const assignment =
                createAssignment("OA-001");

            store.upsert(assignment);

            expect(
                store.getById("OA-001")
            ).toEqual(assignment);
        });


        it("returns undefined for an unknown id", () => {
            const store =
                new OperationalAssignmentStore();

            expect(
                store.getById("UNKNOWN")
            ).toBeUndefined();
        });


        it("replaces the complete collection", () => {
            const store =
                new OperationalAssignmentStore();

            store.upsert(
                createAssignment("OA-001")
            );

            const replacement =
                createAssignment("OA-002");

            store.replaceAll([
                replacement,
            ]);

            expect(store.getAll()).toEqual([
                replacement,
            ]);

            expect(
                store.getById("OA-001")
            ).toBeUndefined();
        });


        it("does not expose the internal collection", () => {
            const store =
                new OperationalAssignmentStore();

            store.upsert(
                createAssignment("OA-001")
            );

            const assignments =
                store.getAll();

            assignments.push(
                createAssignment("OA-002")
            );

            expect(
                store.getAll()
            ).toHaveLength(1);
        });


        it("inserts a new assignment through upsert", () => {
            const store =
                new OperationalAssignmentStore();

            const assignment =
                createAssignment("OA-001");

            store.upsert(assignment);

            expect(store.getAll()).toEqual([
                assignment,
            ]);
        });


        it("replaces an existing assignment through upsert", () => {
            const store =
                new OperationalAssignmentStore();

            store.upsert(
                createAssignment("OA-001")
            );

            const replacement =
                createAssignment("OA-001");

            store.upsert(replacement);

            expect(store.getAll()).toEqual([
                replacement,
            ]);

            expect(
                store.getAll()
            ).toHaveLength(1);
        });
        it("isolates stored assignments from input and returned object mutations", () => {
            const store = new OperationalAssignmentStore();
            const source = createAssignment("OA-ISOLATED");

            store.upsert(source);
            source.objective = "mutated input";
            source.resource.push("Injected");

            const returned = store.getById("OA-ISOLATED")!;
            returned.objective = "mutated output";
            returned.resource.push("Returned mutation");

            const listed = store.getAll()[0];
            listed.objective = "mutated list item";
            listed.resource.push("List mutation");

            expect(store.getById("OA-ISOLATED")).toMatchObject({
                objective: "Objective OA-ISOLATED",
                resource: ["Excel", "Repository"]
            });
        });

    }
);
