/**
 * MysticOS Command Evidence Mapper
 *
 * MCK-UI-REALITY-009.4
 *
 * Converts command feedback into
 * observable evidence timeline items.
 *
 * MUST NOT contain:
 * - execution logic
 * - governance logic
 * - persistence logic
 */


import type {
    CommandFeedback
}
from "./CommandFeedbackContract";



export interface CommandEvidenceItem {


    id:
        string;



    timestamp:
        string;



    action:
        string;



    status:
        string;



    message:
        string;



    source:
        string;

}




export function mapCommandEvidence(

    feedbacks:
        CommandFeedback[]

):
CommandEvidenceItem[] {


    return feedbacks.map(

        feedback => ({


            id:
                feedback.id,


            timestamp:

                new Date(
                    feedback.createdAt
                )
                .toLocaleTimeString(),


            action:
                feedback.action,


            status:
                feedback.status,


            message:
                feedback.message,


            source:
                feedback.source


        })

    );

}