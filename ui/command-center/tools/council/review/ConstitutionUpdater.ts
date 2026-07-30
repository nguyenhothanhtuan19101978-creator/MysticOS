import {
    LessonReport
}
from "./LessonExtractor";


export class ConstitutionUpdater {


    generateProposal(
        report:LessonReport
    ){


        return {


            generatedAt:
                new Date()
                .toISOString(),


            proposals:
                report.constitutionProposal,


            status:
                "PENDING_FOUNDER_APPROVAL"

        };

    }

}
