export interface KnowledgeNode {

 id:string;

 type:
 | "component"
 | "module"
 | "checkpoint"
 | "evidence"
 | "decision"
 | "reality";

 label:string;

 metadata?:Record<string,unknown>;

}
