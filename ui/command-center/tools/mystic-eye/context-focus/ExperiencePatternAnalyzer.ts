export interface ExperiencePattern {

    pattern: string;

    relevance: number;

}


export class ExperiencePatternAnalyzer {


    analyze(
        experience: unknown
    ): ExperiencePattern {
        void experience;


        return {

            pattern:
                "experience-learning-pattern",

            relevance:
                0.5

        };

    }


}
