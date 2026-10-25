/**
 * MysticOS Command History Mapper
 *
 * MCK-UI-REALITY-009.3
 *
 * Converts command feedback memory
 * into visualization models.
 *
 * MUST NOT contain:
 * - execution logic
 * - storage logic
 * - runtime decisions
 */


import type {
    CommandFeedback
}
from "./CommandFeedbackContract";



export interface CommandHistoryItem {


    id:
        string;


    action:
        string;


    status:
        string;


    message:
        string;


    timestamp:
        string;


}






export function mapCommandHistory(

    feedbacks:
        CommandFeedback[]

):
CommandHistoryItem[] {


    return feedbacks.map(

        feedback => ({

            id:
                feedback.id,


            action:
                feedback.action,


            status:
                feedback.status,


            message:
                feedback.message,


            timestamp:

                new Date(
                    feedback.createdAt
                )
                .toLocaleTimeString()

        })

    );

}