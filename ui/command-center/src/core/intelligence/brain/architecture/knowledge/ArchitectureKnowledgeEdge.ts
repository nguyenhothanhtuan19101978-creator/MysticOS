/**
 * MCK-BRAIN-ARCH-001.1
 *
 * Architecture Knowledge Relationship
 */


export type KnowledgeRelation =


"IMPORTS"

|

"DEPENDS_ON"

|

"CONTAINS"

|

"REPAIRED_BY"

|

"EVOLVED_FROM";



export interface ArchitectureKnowledgeEdge {


 from:string;


 to:string;


 relation:KnowledgeRelation;



 weight:number;



 createdAt:string;


}