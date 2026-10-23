export type PatternSeverity =

    "LOW" |
    "MEDIUM" |
    "HIGH";



export interface ExperiencePatternContract {


    patternId:

        string;



    sourceAgent:

        string;



    signature:

        string;



    occurrences:

        number;



    severity:

        PatternSeverity;



    insight:

        string;



    createdAt:

        number;

}