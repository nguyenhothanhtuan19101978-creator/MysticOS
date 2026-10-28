export interface RiskOpportunity {

    risk: number;

    opportunity: number;

}


export class RiskOpportunityAnalyzer {


    analyze(
        scenario: unknown
    ): RiskOpportunity {
        void scenario;


        return {

            risk:
                0.5,

            opportunity:
                0.5

        };

    }


}
