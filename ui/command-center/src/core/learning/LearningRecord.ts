// src/core/learning/LearningRecord.ts


/**
 * MysticOS Learning Type
 */
export type LearningType =


    | "PATTERN"
    | "DECISION"
    | "OPTIMIZATION"
    | "KNOWLEDGE"
    | "BEHAVIOR";








/**
 * MysticOS Learning Record
 *
 * Represents knowledge gained
 * from experience.
 */
export interface LearningRecord {



    /**
     * Unique identifier
     */
    id:string;





    /**
     * Learning category
     */
    type:LearningType;





    /**
     * Original experience source
     */
    sourceMemoryIds:string[];





    /**
     * Learned conclusion
     */
    conclusion:string;





    /**
     * Confidence score
     *
     * 0 - 100
     */
    confidence:number;





    /**
     * Creation timestamp
     */
    createdAt:number;





    /**
     * Additional information
     */
    metadata?:Record<string, unknown>;


}