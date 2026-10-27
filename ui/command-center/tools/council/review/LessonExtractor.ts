import {
    SessionReview
}
from "./SessionReviewer";


export interface LessonReport {

    lessons:string[];

    constitutionProposal:string[];

}



export class LessonExtractor {


    extract(
        review:SessionReview
    ):LessonReport {


        return {


            lessons:
                review.lessons,


            constitutionProposal:
            [
                "Repeated manual operations should be automated."
            ]

        };

    }

}
