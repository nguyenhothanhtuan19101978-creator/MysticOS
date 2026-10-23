/**
 * MCK-BRAIN-ARCH-001
 *
 * Architecture Observation Input
 *
 * Source:
 * Mystic Eye
 */


export interface ArchitectureObservation {


 id:string;


 sourceFile:string;


 signal:string;


 health:number;


 metadata?:Record<string,unknown>;


 observedAt:string;


}