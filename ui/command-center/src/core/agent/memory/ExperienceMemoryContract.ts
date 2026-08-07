export type ExperienceOutcome =

    "SUCCESS" |
    "FAILURE" |
    "PARTIAL";



export interface ExperienceMemoryContract {


    experienceId:

        string;



    sourceAgent:

        string;



    action:

        string;



    outcome:

        ExperienceOutcome;



    confidence:

        number;



    lesson:

        string;



    createdAt:

        number;

}