// src/core/memory/MemoryRecord.ts



/**
 * MysticOS Memory Type
 */
export type MemoryType =

    | "USER"
    | "PROJECT"
    | "DECISION"
    | "KNOWLEDGE"
    | "EVENT"
    | "SYSTEM";





/**
 * Additional memory information
 */
export interface MemoryMetadata {


    tags?: string[];


    relatedIds?: string[];


    [key:string]: unknown;

}





/**
 * Unified MysticOS Memory Record
 *
 * Compatible with:
 *
 * - MemoryBus
 * - MemoryManager
 * - MemoryStore
 * - Learning Engine
 */
export interface MemoryRecord {



    /**
     * Unique identifier
     */
    id:string;



    /**
     * Legacy memory key
     */
    key:string;



    /**
     * Memory category
     */
    type:MemoryType;



    /**
     * Human readable content
     */
    content:string;



    /**
     * Legacy stored value
     *
     * Used by MemoryBus
     */
    value:unknown;



    /**
     * Legacy source
     */
    source?:string;



    /**
     * Entity reference
     */
    entityId:string;



    /**
     * Legacy timestamp
     */
    timestamp:number;



    /**
     * Modern lifecycle timestamps
     */
    createdAt:number;


    updatedAt:number;



    /**
     * Importance score
     */
    importance:number;



    /**
     * Extended metadata
     */
    metadata?:MemoryMetadata;


}