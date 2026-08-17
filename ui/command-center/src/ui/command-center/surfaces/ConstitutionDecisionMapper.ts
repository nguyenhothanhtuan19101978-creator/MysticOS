import type {
    CommandFeedback
}
from "./CommandFeedbackContract";


import type {
    ConstitutionDecisionView
}
from "./ConstitutionDecisionContract";




export function mapConstitutionDecision(

    feedbacks:
        CommandFeedback[]

):

ConstitutionDecisionView[] {


    return feedbacks.map(

        feedback => ({


            id:
                feedback.id,


            operation:
                feedback.action,



            status:

                feedback.status === "SUCCESS"

                ?

                "ALLOWED"

                :

                feedback.status === "DENIED"

                ?

                "DENIED"

                :

                "UNKNOWN",



            reason:
                feedback.message,



            evidenceRequired:
                true,



            createdAt:
                feedback.createdAt


        })

    );


}