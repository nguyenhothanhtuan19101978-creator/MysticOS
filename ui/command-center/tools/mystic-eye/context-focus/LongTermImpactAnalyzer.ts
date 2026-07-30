export interface ImpactAnalysis {

    horizon: string;

    impactScore: number;

}


export class LongTermImpactAnalyzer {


    analyze(
        scenario: unknown
    ): ImpactAnalysis {


        return {

            horizon:
                "long-term",

            impactScore:
                0.5

        };

    }


}
