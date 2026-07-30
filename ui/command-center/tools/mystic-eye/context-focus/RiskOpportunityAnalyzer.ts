export interface RiskOpportunity {

    risk: number;

    opportunity: number;

}


export class RiskOpportunityAnalyzer {


    analyze(
        scenario: unknown
    ): RiskOpportunity {


        return {

            risk:
                0.5,

            opportunity:
                0.5

        };

    }


}
