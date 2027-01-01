import {
    describe,
    expect,
    it
} from "vitest";

import {
    SecurityGovernanceDecisionService
} from "../SecurityGovernanceDecisionService";

import type {
    ThreatGovernanceReviewRequest
} from "../ThreatGovernanceReviewTypes";

describe(
    "MCK-SECURITY-FOUNDATION-001 Founder Governance Pending Decision Store",
    () => {
        const createReviewRequest = (): ThreatGovernanceReviewRequest => ({
            id: crypto.randomUUID(),
            signal: {
                id: crypto.randomUUID(),
                sourceEventId: "machine-intervention-test",
                level: "HIGH",
                description: "Machine intervention approval test",
                timestamp: Date.now(),
            },
            status: "PENDING",
            createdAt: Date.now(),
            scope: {
                capability: "MACHINE_INTERVENTION",
                resource: "machine-intervention-test",
            },
        });

        it("creates and retrieves a deferred decision", () => {
            const service = new SecurityGovernanceDecisionService();
            const request = createReviewRequest();
            const decision = service.createDecision(request);

            expect(decision.status).toBe("DEFERRED");
            expect(decision.reviewRequest.id).toBe(request.id);
            expect(decision.scope.capability).toBe("MACHINE_INTERVENTION");
            expect(decision.rationale).toBe("Awaiting Founder governance review");
            expect(service.getDecision(request.id)).toBe(decision);
        });

        it("stores a detached and deeply immutable request snapshot", () => {
            const service = new SecurityGovernanceDecisionService();
            const request = createReviewRequest();
            const decision = service.createDecision(request);

            request.scope.resource = "caller-mutated-resource";
            request.signal.description = "caller-mutated-description";

            expect(decision.scope.resource).toBe("machine-intervention-test");
            expect(decision.reviewRequest.scope.resource).toBe("machine-intervention-test");
            expect(decision.reviewRequest.signal.description).toBe("Machine intervention approval test");
            expect(Object.isFrozen(decision)).toBe(true);
            expect(Object.isFrozen(decision.reviewRequest)).toBe(true);
            expect(Object.isFrozen(decision.reviewRequest.signal)).toBe(true);
            expect(Object.isFrozen(decision.reviewRequest.scope)).toBe(true);
            expect(Object.isFrozen(decision.scope)).toBe(true);
            expect(Reflect.set(decision, "status", "APPROVED")).toBe(false);
            expect(Reflect.set(decision.scope, "resource", "tampered-resource")).toBe(false);
            expect(Reflect.set(decision.reviewRequest.signal, "description", "tampered")).toBe(false);
            expect(service.getDecision(request.id)?.status).toBe("DEFERRED");
        });

        it("does not expose an approval, rejection, or public decision-map mutation API", () => {
            const service = new SecurityGovernanceDecisionService();

            expect(Reflect.get(service, "approveDecision")).toBeUndefined();
            expect(Reflect.get(service, "rejectDecision")).toBeUndefined();
            expect(Reflect.get(service, "decisions")).toBeUndefined();
        });

        it("returns a detached pending list that cannot alter stored decisions", () => {
            const service = new SecurityGovernanceDecisionService();
            const request = createReviewRequest();

            service.createDecision(request);
            const pending = service.listPendingDecisions();

            expect(pending).toHaveLength(1);
            pending.pop();
            expect(service.listPendingDecisions()).toHaveLength(1);
            expect(service.getDecision(request.id)?.status).toBe("DEFERRED");
        });

        it("returns null for an unknown request", () => {
            const service = new SecurityGovernanceDecisionService();
            expect(service.getDecision("unknown-request")).toBeNull();
        });
    }
);
