/**
 *
 * MCK-TEMPLE-REALITY-009.3
 *
 * Collaboration Governance Policy
 *
 */



export interface CollaborationPolicy {


    id:string;


    name:string;



    canExecute:

    (

      action:string,

      context:any

    )=>boolean;



}