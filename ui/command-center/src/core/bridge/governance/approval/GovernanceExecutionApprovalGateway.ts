/**
 * MCK-BRIDGE-002.3.3
 * Governance Execution Approval Gateway
 */


import type {
    GovernanceApprovalContext
} from "./GovernanceApprovalContext";


import type {
    GovernanceApprovalResult
} from "./GovernanceApprovalResult";


export class GovernanceExecutionApprovalGateway {


    approve(
        context: GovernanceApprovalContext
    ): GovernanceApprovalResult {


        if (
            context.decision.status !== "APPROVED"
        ) {

            return {

                approvalId:
                    context.approvalId,


                status:
                    "DENIED",


                reason:
                    "Governance decision not approved",


                timestamp:
                    new Date().toISOString()

            };

        }


        return {

            approvalId:
                context.approvalId,


            status:
                "APPROVED",


            reason:
                "Execution approved by governance gateway",


            timestamp:
                new Date().toISOString()

        };

    }

}