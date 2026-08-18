/**
 * MCK-BRAIN-ARCH-001.2
 *
 * Architecture Pattern Definition
 */


export type ArchitecturePatternType =


"HEALTH_DECAY"

|

"REPAIR_FREQUENCY_SPIKE"

|

"INSTABILITY_CLUSTER"

|

"STABLE_EVOLUTION";



export interface ArchitecturePattern {


 id:string;


 type:
 ArchitecturePatternType;


 description:string;


 confidence:number;


 detectedAt:string;


}