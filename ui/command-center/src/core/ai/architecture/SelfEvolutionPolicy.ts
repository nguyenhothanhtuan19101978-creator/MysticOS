/**
 * MysticOS Architecture Intelligence
 *
 * Self Evolution Policy
 *
 * Defines rules for architecture evolution.
 *
 * MCK-019.C.6.6.8
 */



export interface SelfEvolutionPolicy {


    allowEvolution:boolean;



    minimumConfidence:number;



    requireApproval:boolean;



    maxRisk:
        "LOW"
        |
        "MEDIUM"
        |
        "HIGH";



}