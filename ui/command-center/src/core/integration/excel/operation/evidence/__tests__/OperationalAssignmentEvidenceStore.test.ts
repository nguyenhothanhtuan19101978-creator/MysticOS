import { describe, expect, it } from "vitest";

import { OperationalAssignmentEvidenceStore } from "../OperationalAssignmentEvidenceStore";

describe("OperationalAssignmentEvidenceStore", () => {
    it("isolates stored evidence from input and returned object mutations", () => {
        const store = new OperationalAssignmentEvidenceStore();
        const input = {
            id: "EV-ISOLATED",
            assignmentId: "OA-ISOLATED",
            action: "IMPORT",
            source: "EXCEL" as const,
            timestamp: "2026-11-12T00:00:00.000Z",
            details: "Original evidence"
        };

        store.append(input);
        input.details = "Mutated input";

        const returned = store.getByAssignment("OA-ISOLATED")[0];
        returned.details = "Mutated query result";
        store.getAll()[0].details = "Mutated list result";

        expect(store.getByAssignment("OA-ISOLATED")[0].details).toBe("Original evidence");
    });
});
