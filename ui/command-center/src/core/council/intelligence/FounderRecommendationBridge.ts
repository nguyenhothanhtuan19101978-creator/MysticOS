import type {
    CouncilIntelligenceReport
} from "./CouncilIntelligenceReport";



export interface FounderRecommendation {


    source:
        "COUNCIL_INTELLIGENCE";



    message:
        string;



    stability:
        "STABLE"
        |
        "UNSTABLE";



    requiresFounderDecision:
        boolean;



    timestamp:
        number;

}



export class FounderRecommendationBridge {



    create(

        report:
            CouncilIntelligenceReport

    ):

        FounderRecommendation {


        return {


            source:
                "COUNCIL_INTELLIGENCE",


            message:

                report.summary,


            stability:
                report.stability,


            requiresFounderDecision:
                true,


            timestamp:
                Date.now()


        };

    }


}
