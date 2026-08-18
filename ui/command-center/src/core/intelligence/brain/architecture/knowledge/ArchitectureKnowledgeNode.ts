/**
 * MCK-BRAIN-ARCH-001.1
 *
 * Architecture Knowledge Node
 */


export type KnowledgeNodeType =


"FILE"

|

"MODULE"

|

"COMPONENT"

|

"SERVICE"

|

"CONTRACT";



export interface ArchitectureKnowledgeNode {


 id:string;


 name:string;


 path:string;


 type:KnowledgeNodeType;



 healthHistory:number[];



 observationCount:number;



 createdAt:string;



 updatedAt:string;


}