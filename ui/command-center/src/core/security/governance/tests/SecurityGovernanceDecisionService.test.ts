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
    "MCK-SECURITY-FOUNDATION-001 Founder Governance Approval",
    () => {

        const createReviewRequest = ():
            ThreatGovernanceReviewRequest => {

            return {

                id:
                    crypto.randomUUID(),

                signal: {

                    id:
                        crypto.randomUUID(),

                    sourceEventId:
                        "machine-intervention-test",

                    level:
                        "HIGH",

                    description:
                        "Machine intervention approval test",

                    timestamp:
                        Date.now(),

                },

                status:
                    "PENDING",

                createdAt:
                    Date.now(),

                scope: {

                    capability:
                        "MACHINE_INTERVENTION",

                    resource:
                        "machine-intervention-test",

                },

            };

        };


        it(
            "creates a deferred governance decision",
            () => {

                const service =
                    new SecurityGovernanceDecisionService();

                const request =
                    createReviewRequest();

                const decision =
                    service.createDecision(
                        request
                    );

                expect(
                    decision.status
                ).toBe("DEFERRED");

                expect(
                    decision.reviewRequest.id
                ).toBe(request.id);

                expect(
                    decision.rationale
                ).toBe(
                    "Awaiting Founder governance review"
                );

            }
        );


        it(
            "allows Founder to approve a deferred decision",
            () => {

                const service =
                    new SecurityGovernanceDecisionService();

                const request =
                    createReviewRequest();

                const deferred =
                    service.createDecision(
                        request
                    );

                const approved =
                    service.approveDecision(
                        request.id
                    );

                expect(
                    approved
                ).not.toBeNull();

                expect(
                    approved?.id
                ).toBe(deferred.id);

                expect(
                    approved?.status
                ).toBe("APPROVED");

                expect(
                    approved?.rationale
                ).toBe(
                    "Approved by Founder governance"
                );

            }
        );


        it(
            "persists the Founder approval",
            () => {

                const service =
                    new SecurityGovernanceDecisionService();

                const request =
                    createReviewRequest();

                service.createDecision(
                    request
                );

                service.approveDecision(
                    request.id
                );

                const decision =
                    service.getDecision(
                        request.id
                    );

                expect(
                    decision?.status
                ).toBe("APPROVED");

            }
        );


        it(
            "rejects a deferred governance decision",
            () => {

                const service =
                    new SecurityGovernanceDecisionService();

                const request =
                    createReviewRequest();

                service.createDecision(
                    request
                );

                const rejected =
                    service.rejectDecision(
                        request.id
                    );

                expect(
                    rejected?.status
                ).toBe("REJECTED");

                expect(
                    rejected?.rationale
                ).toBe(
                    "Rejected by Founder governance"
                );

            }
        );


        it(
            "returns null when approving an unknown request",
            () => {

                const service =
                    new SecurityGovernanceDecisionService();

                const result =
                    service.approveDecision(
                        "unknown-request"
                    );

                expect(
                    result
                ).toBeNull();

            }
        );

    }
);