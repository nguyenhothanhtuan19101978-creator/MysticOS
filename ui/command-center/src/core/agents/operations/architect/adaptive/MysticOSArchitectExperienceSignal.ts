export interface MysticOSArchitectExperienceSignal {

    experienceId:string;

    pairId:string;

    contextKey:string;

    outcome:
        "SUCCESS"
        | "MODIFIED"
        | "FAILED"
        | "ESCALATED";

    lesson:string;

    confidence:number;

    evidenceIds:string[];

    sealed:boolean;

}
