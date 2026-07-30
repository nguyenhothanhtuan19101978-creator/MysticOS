export interface ExperiencePattern {

    pattern: string;

    relevance: number;

}


export class ExperiencePatternAnalyzer {


    analyze(
        experience: unknown
    ): ExperiencePattern {


        return {

            pattern:
                "experience-learning-pattern",

            relevance:
                0.5

        };

    }


}
