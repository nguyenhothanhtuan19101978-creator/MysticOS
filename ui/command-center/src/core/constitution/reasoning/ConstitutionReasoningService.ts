/**
 * MysticOS Constitution Reasoning
 *
 * Constitution Reasoning Service v1.0
 *
 * Responsibility:
 * - Convert Constitution Insight
 *   into Reasoning Insight
 *
 * Boundary:
 * - Read only
 * - No authority
 * - No mutation
 * - No execution
 */


import type {
    ConstitutionInsight
} from "../intelligence/ConstitutionInsight";


import type {
    ConstitutionReasoningInsight,
    ConstitutionReasoningLevel,
    ConstitutionRuleImpact
} from "./ConstitutionReasoningInsight";



export class ConstitutionReasoningService {



    public reason(
        insight: ConstitutionInsight
    ): ConstitutionReasoningInsight {


        return {

            evidenceId:
                insight.evidenceId,


            reasoningLevel:
                this.resolveLevel(
                    insight.severity
                ),


            explanation:
                this.createExplanation(
                    insight.severity
                ),


            ruleImpacts:
                this.resolveRuleImpacts(
                    insight.severity
                ),


            confidence:
                insight.confidence,


            readonly:
                true,


            createdAt:
                Date.now()
        };
    }




    private resolveLevel(
        severity:
            ConstitutionInsight["severity"]
    ): ConstitutionReasoningLevel {


        switch (severity) {

            case "CRITICAL":

                return "ESCALATION";


            case "WARNING":

                return "ATTENTION";


            default:

                return "NORMAL";
        }
    }





    private createExplanation(
        severity:
            ConstitutionInsight["severity"]
    ): string {


        switch (severity) {


            case "CRITICAL":

                return (
                    "Reasoning indicates " +
                    "a significant Constitution condition " +
                    "requiring governance observation."
                );


            case "WARNING":

                return (
                    "Reasoning indicates " +
                    "a Constitution condition " +
                    "requiring monitoring."
                );


            default:

                return (
                    "Reasoning indicates " +
                    "normal Constitution operation."
                );
        }
    }





    private resolveRuleImpacts(
        severity:
            ConstitutionInsight["severity"]
    ): ConstitutionRuleImpact[] {



        switch (severity) {


            case "CRITICAL":

                return [

                    {
                        rule:
                            "Constitution Governance Integrity",

                        impact:
                            "Governance state requires review",

                        severity:
                            "HIGH"
                    },

                    {
                        rule:
                            "Runtime Constitutional Boundary",

                        impact:
                            "Runtime observation detected degradation",

                        severity:
                            "HIGH"
                    }

                ];



            case "WARNING":

                return [

                    {
                        rule:
                            "Constitution Observation Rule",

                        impact:
                            "Condition requires monitoring",

                        severity:
                            "MEDIUM"
                    }

                ];



            default:

                return [

                    {
                        rule:
                            "Constitution Stability Rule",

                        impact:
                            "No abnormal condition detected",

                        severity:
                            "LOW"
                    }

                ];
        }
    }
}