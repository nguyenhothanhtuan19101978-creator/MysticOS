import type {
    ThreatGovernanceReviewRequest
} from "./ThreatGovernanceReviewTypes";


import type {
    SecurityGovernanceDecision
} from "./SecurityGovernanceDecisionTypes";


export class SecurityGovernanceDecisionService {


    private readonly decisions:
        Map<string, SecurityGovernanceDecision> =
        new Map();


    createDecision(
        request:
            ThreatGovernanceReviewRequest
    ):
        SecurityGovernanceDecision {


        const existing =
            this.decisions.get(
                request.id
            );


        if (
            existing
        ) {

            return existing;

        }


        const decision:
            SecurityGovernanceDecision = {

                id:
                    crypto.randomUUID(),

                reviewRequest:
                    request,

                status:
                    "DEFERRED",

                rationale:
                    "Awaiting Founder governance review",

                decidedAt:
                    Date.now()

            };


        this.decisions.set(
            request.id,
            decision
        );


        return decision;

    }


    getDecision(
        requestId:
            string
    ):
        SecurityGovernanceDecision | null {


        return (
            this.decisions.get(
                requestId
            ) ??
            null
        );

    }


    approveDecision(
        requestId:
            string
    ):
        SecurityGovernanceDecision | null {


        const decision =
            this.decisions.get(
                requestId
            );


        if (
            !decision
        ) {

            return null;

        }


        if (
            decision.status !==
            "DEFERRED"
        ) {

            return decision;

        }


        const approved:
            SecurityGovernanceDecision = {

                ...decision,

                status:
                    "APPROVED",

                rationale:
                    "Approved by Founder governance",

                decidedAt:
                    Date.now()

            };


        this.decisions.set(
            requestId,
            approved
        );


        return approved;

    }


    rejectDecision(
        requestId:
            string
    ):
        SecurityGovernanceDecision | null {


        const decision =
            this.decisions.get(
                requestId
            );


        if (
            !decision
        ) {

            return null;

        }


        if (
            decision.status !==
            "DEFERRED"
        ) {

            return decision;

        }


        const rejected:
            SecurityGovernanceDecision = {

                ...decision,

                status:
                    "REJECTED",

                rationale:
                    "Rejected by Founder governance",

                decidedAt:
                    Date.now()

            };


        this.decisions.set(
            requestId,
            rejected
        );


        return rejected;

    }


    listPendingDecisions():
        SecurityGovernanceDecision[] {


        return Array.from(
            this.decisions.values()
        ).filter(
            decision =>
                decision.status ===
                "DEFERRED"
        );

    }

}


export const securityGovernanceDecisionService =
    new SecurityGovernanceDecisionService();