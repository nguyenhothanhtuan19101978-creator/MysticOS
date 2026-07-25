// src/core/knowledge/KnowledgeRecord.ts



/**
 * MysticOS Knowledge Category
 */
export type KnowledgeType =


    | "RULE"
    | "FACT"
    | "PATTERN"
    | "DECISION"
    | "STRATEGY"
    | "CONCEPT";







/**
 * Knowledge Origin
 */
export type KnowledgeSource =


    | "MEMORY"
    | "LEARNING"
    | "SYSTEM"
    | "USER";









/**
 * MysticOS Knowledge Record
 *
 * Represents persistent knowledge
 * extracted from learning.
 */
export interface KnowledgeRecord {



    /**
     * Unique identifier
     */
    id:string;





    /**
     * Knowledge classification
     */
    type:KnowledgeType;





    /**
     * Knowledge statement
     */
    content:string;





    /**
     * Source learning records
     */
    sourceLearningIds:string[];





    /**
     * Confidence level
     *
     * 0 - 100
     */
    confidence:number;





    /**
     * Knowledge importance
     *
     * 0 - 100
     */
    importance:number;





    /**
     * Creation timestamp
     */
    createdAt:number;





    /**
     * Last update timestamp
     */
    updatedAt:number;





    /**
     * Knowledge metadata
     */
    metadata?:

        Record<string, unknown>;



}