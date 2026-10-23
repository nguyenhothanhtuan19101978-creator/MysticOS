/**
 * MysticOS Architecture Intelligence
 *
 * Architecture Governance Policy
 *
 * Defines architecture rules.
 *
 * MCK-019.C.6.6.3
 */



export interface ArchitecturePolicy {



    maxCycles:number;



    maxViolations:number;



    minimumScore:number;



    allowMediumRisk:boolean;



}







export const DefaultArchitecturePolicy:
ArchitecturePolicy =
{

    maxCycles:
        0,


    maxViolations:
        0,


    minimumScore:
        80,


    allowMediumRisk:
        true


};