import type {

    ConstitutionLearningPattern

} from "../learning/ConstitutionLearningPatternContract";


import type {

    ConstitutionLearningGovernanceEvidence

} from "./ConstitutionLearningGovernanceEvidenceContract";



export class ConstitutionLearningGovernanceEvidenceBridge {



    adapt(

        pattern:

            ConstitutionLearningPattern

    ):

        ConstitutionLearningGovernanceEvidence {



        let level:

            "INFORMATIONAL"

            | "REVIEW"

            | "IMPORTANT";





        if(

            pattern.type === "POSITIVE"

            &&

            pattern.confidence >= 0.8

        ){

            level =

                "IMPORTANT";

        }

        else if(

            pattern.type === "RISK"

        ){

            level =

                "REVIEW";

        }

        else {

            level =

                "INFORMATIONAL";

        }





        return {


            evidenceId:

                `LEARN-GOV-${Date.now()}`,


            entityId:

                pattern.entityId,


            planId:

                pattern.planId,


            patternType:

                pattern.type,


            level,


            confidence:

                pattern.confidence,


            summary:

                pattern.pattern,


            createdAt:

                Date.now()

        };

    }

}