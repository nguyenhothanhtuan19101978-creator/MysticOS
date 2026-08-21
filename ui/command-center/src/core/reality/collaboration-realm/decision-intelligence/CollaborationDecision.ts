/**
 *
 * MCK-TEMPLE-REALITY-009.2
 *
 * Collaboration Decision
 *
 */


export type DecisionPriority =

    | "LOW"

    | "MEDIUM"

    | "HIGH"

    | "CRITICAL";





export interface CollaborationDecision {


    id:string;


    title:string;


    reason:string;


    priority:

      DecisionPriority;



    confidence:number;



    createdAt:string;


}