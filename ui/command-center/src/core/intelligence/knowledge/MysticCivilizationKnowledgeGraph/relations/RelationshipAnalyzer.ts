import type {
KnowledgeRelationType
} from "./KnowledgeRelationType";


export interface KnowledgeRelationship {

    from:string;

    to:string;

    relation:KnowledgeRelationType;

    strength:number;

}
