import type {
    FounderProtectionSignal,
    FounderProtectionAssessment,
    FounderRiskLevel
} from "./FounderProtectionIntelligenceContract";


export class FounderProtectionRiskAssessmentEngine {


    assess(
        signals:
            FounderProtectionSignal[]
    ):
        FounderProtectionAssessment {


        const riskLevel =
            this.calculateRisk(
                signals
            );


        return {

            riskLevel,

            confidence:
                signals.length > 0
                    ? 0.8
                    : 0.2,


            signals,


            recommendation:
                this.createRecommendation(
                    riskLevel
                ),


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }



    private calculateRisk(
        signals:
            FounderProtectionSignal[]
    ):
        FounderRiskLevel {


        if (
            signals.length >= 5
        ) {

            return "CRITICAL";
        }


        if (
            signals.length >= 3
        ) {

            return "HIGH";
        }


        if (
            signals.length > 0
        ) {

            return "MEDIUM";
        }


        return "LOW";
    }



    private createRecommendation(
        level:
            FounderRiskLevel
    ):
        string {


        switch(level) {


            case "CRITICAL":

                return "Review emergency protection state";


            case "HIGH":

                return "Increase governance observation";


            case "MEDIUM":

                return "Monitor system signals";


            default:

                return "No action required";
        }
    }
}