export interface MysticOSCollectiveLesson {

    collectiveLessonId:string;

    pairId:string;

    sourceArchitectIds:string[];

    sourceMemoryIds:string[];

    principle:string;

    confidence:number;

    agreement:number;

    disagreement:number;

    applicableContexts:string[];

    createdAt:number;

    sealed:boolean;

}
