/**
 * MysticOS Governance Evidence Mapper
 *
 * MCK-UI-REALITY-009.5
 *
 * Converts command evidence
 * into governance observation.
 */


import type {
    CommandFeedback
}
from "./CommandFeedbackContract";



import type {
    GovernanceEvidence
}
from "./GovernanceEvidenceContract";





export function mapGovernanceEvidence(

    feedbacks:
        CommandFeedback[]

):

GovernanceEvidence[] {


    return feedbacks.map(

        feedback => ({


            id:
                feedback.id,


            commandId:
                feedback.commandId,


            action:
                feedback.action,


            status:

                feedback.status === "SUCCESS"

                ?

                "COMPLIANT"

                :

                feedback.status === "DENIED"

                ?

                "REJECTED"

                :

                "UNKNOWN",



            explanation:
                feedback.message,


            createdAt:
                feedback.createdAt


        })

    );

}