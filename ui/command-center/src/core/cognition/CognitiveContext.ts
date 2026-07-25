// src/core/cognition/CognitiveContext.ts



import type {
    KnowledgeRecord
} from "../knowledge/KnowledgeRecord";



import type {
    MemoryRecord
} from "../memory/MemoryRecord";





/**
 * Cognitive Goal
 */
export interface CognitiveGoal {


    id:string;


    description:string;


    priority:number;


}







/**
 * MysticOS Cognitive Context
 *
 * Contains all information
 * required for reasoning.
 */
export interface CognitiveContext {



    /**
     * Context identifier
     */
    id:string;





    /**
     * Current situation
     */
    situation:string;





    /**
     * Active goals
     */
    goals:CognitiveGoal[];





    /**
     * Relevant memories
     */
    memories:MemoryRecord[];





    /**
     * Relevant knowledge
     */
    knowledge:KnowledgeRecord[];





    /**
     * Creation time
     */
    createdAt:number;





    /**
     * Additional context data
     */
    metadata?:

        Record<string, unknown>;



}