import type {
    PatternAnalysisResult
} from "../observation/CrossWorldPatternAnalyzer";



export type ConstitutionRiskLevel =

    | "LOW"

    | "MEDIUM"

    | "HIGH";




export interface ConstitutionGuardResult {


    allowed:
        boolean;



    riskLevel:
        ConstitutionRiskLevel;



    confidence:
        number;



    reason:
        string;

}





export class ConstitutionIntelligenceGuard {



    evaluate(

        pattern:
            PatternAnalysisResult

    ):
        ConstitutionGuardResult {



        if (

            !pattern.patternDetected

        ) {


            return {


                allowed:
                    true,


                riskLevel:
                    "LOW",


                confidence:
                    0.95,


                reason:
                    "No cross world risk detected"

            };

        }





        if (

            pattern.confidence >= 0.85

        ) {


            return {


                allowed:
                    false,


                riskLevel:
                    "HIGH",


                confidence:
                    pattern.confidence,


                reason:
                    "High impact cross world pattern detected"

            };

        }





        return {


            allowed:
                true,


            riskLevel:
                "MEDIUM",


            confidence:
                pattern.confidence,


            reason:
                "Pattern requires observation"

        };

    }

}