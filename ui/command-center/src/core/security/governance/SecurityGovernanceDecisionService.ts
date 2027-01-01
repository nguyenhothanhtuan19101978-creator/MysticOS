import type {
    ThreatGovernanceReviewRequest
} from "./ThreatGovernanceReviewTypes";

import type {
    SecurityGovernanceDecision
} from "./SecurityGovernanceDecisionTypes";

export class SecurityGovernanceDecisionService {
    readonly #decisions = new Map<string, SecurityGovernanceDecision>();

    createDecision(
        request: ThreatGovernanceReviewRequest
    ): SecurityGovernanceDecision {
        const existing = this.#decisions.get(request.id);
        if (existing) return existing;

        // Detach the request and both nested records from caller-owned objects.
        const reviewRequest = Object.freeze({
            ...request,
            signal: Object.freeze({ ...request.signal }),
            scope: Object.freeze({ ...request.scope }),
        });

        const decision: SecurityGovernanceDecision = Object.freeze({
            id: crypto.randomUUID(),
            reviewRequest,
            scope: reviewRequest.scope,
            status: "DEFERRED",
            rationale: "Awaiting Founder governance review",
            decidedAt: Date.now(),
        });

        this.#decisions.set(reviewRequest.id, decision);
        return decision;
    }

    getDecision(requestId: string): SecurityGovernanceDecision | null {
        return this.#decisions.get(requestId) ?? null;
    }

    listPendingDecisions(): SecurityGovernanceDecision[] {
        return Array.from(this.#decisions.values()).filter(
            decision => decision.status === "DEFERRED"
        );
    }
}

export const securityGovernanceDecisionService =
    new SecurityGovernanceDecisionService();
