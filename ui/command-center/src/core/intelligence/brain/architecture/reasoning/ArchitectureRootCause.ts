/**
 * MCK-BRAIN-ARCH-001.3
 *
 * Architecture Root Cause
 */


export type RootCauseType =

"ARCHITECTURE_DRIFT"

|

"DEPENDENCY_PRESSURE"

|

"REPAIR_INSTABILITY"

|

"IMPLEMENTATION_GAP"

|

"UNKNOWN";



export interface ArchitectureRootCause {


 type:RootCauseType;


 explanation:string;


 confidence:number;


}