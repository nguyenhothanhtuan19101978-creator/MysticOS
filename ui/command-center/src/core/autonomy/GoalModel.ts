// src/core/autonomy/GoalModel.ts



/**
 * Goal Status
 */
export type GoalStatus =

    | "CREATED"
    | "ACTIVE"
    | "COMPLETED"
    | "FAILED"
    | "CANCELLED";







/**
 * Goal Priority
 */
export type GoalPriority =

    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";







/**
 * MysticOS Goal Model
 *
 * Represents an objective
 * that the system wants to achieve.
 */
export interface GoalModel {



    /**
     * Unique identifier
     */
    id:string;





    /**
     * Goal description
     */
    description:string;





    /**
     * Priority level
     */
    priority:GoalPriority;





    /**
     * Current state
     */
    status:GoalStatus;





    /**
     * Completion percentage
     *
     * 0 - 100
     */
    progress:number;





    /**
     * Creation time
     */
    createdAt:number;





    /**
     * Last update time
     */
    updatedAt:number;





    /**
     * Extra information
     */
    metadata?:

        Record<string, unknown>;



}