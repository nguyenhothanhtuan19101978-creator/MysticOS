export type MysticOSLessonStrength =
    | "WEAK"
    | "MODERATE"
    | "STRONG"
    | "CRITICAL";

export interface MysticOSArchitectLesson {

    lessonId:string;

    architectId:string;

    pairId:string;

    experienceId:string;

    principle:string;

    supportingEvidenceIds:string[];

    strength:MysticOSLessonStrength;

    confidence:number;

    applicability:number;

    createdAt:number;

    sealed:boolean;

}
