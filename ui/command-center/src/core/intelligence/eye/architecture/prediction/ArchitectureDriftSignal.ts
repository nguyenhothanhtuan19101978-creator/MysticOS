/**
 * MCK-EYE-004.2
 *
 * Architecture Drift Signal
 */


export type DriftLevel =

"STABLE"

|

"WARNING"

|

"HIGH_RISK"

|

"CRITICAL";



export interface ArchitectureDriftSignal {


 nodeId:string;


 level:DriftLevel;



 currentHealth:number;



 predictedHealth:number;



 confidence:number;



 message:string;



 generatedAt:string;


}