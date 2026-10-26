/**
 * MysticOS Command Intelligence Mapper
 *
 * MCK-UI-REALITY-010.1
 *
 * Boundary:
 *
 * Command Feedback
 *        +
 * Governance Evidence
 *        +
 * Constitution Decision
 *
 *              ↓
 *
 * Command Insight
 *
 *
 * Responsibilities:
 * - transform runtime feedback into intelligence observation
 * - create human readable insight
 *
 *
 * MUST NOT contain:
 * - command execution
 * - runtime mutation
 * - governance decision
 * - authorization logic
 */


import type {
    CommandFeedback
}
from "./CommandFeedbackContract";



import type {
    CommandInsight
}
from "./CommandIntelligenceContract";





export function mapCommandIntelligence(

    feedbacks:
        CommandFeedback[]

):

CommandInsight[] {


    return feedbacks.map(

        feedback => {


            const level =

                feedback.status === "DENIED"

                ?

                "WARNING"

                :

                feedback.status === "SUCCESS"

                ?

                "INFO"

                :

                "CRITICAL";





            const recommendation =

                feedback.status === "DENIED"

                ?

                "Review constitutional boundary and governance evidence."

                :

                feedback.status === "SUCCESS"

                ?

                "Continue monitoring runtime stability."

                :

                "Require further runtime observation.";





            return {


                id:

                    feedback.id,



                commandId:

                    feedback.commandId,



                level,



                title:

                    "Runtime Intelligence Observation",



                message:

                    feedback.message,



                recommendation,



                createdAt:

                    feedback.createdAt


            };


        }

    );

}