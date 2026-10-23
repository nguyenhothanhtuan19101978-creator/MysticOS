export interface KnowledgeEdge {

 from:string;

 to:string;

 relation:
 | "belongs_to"
 | "protects"
 | "created_from"
 | "depends_on";

}
