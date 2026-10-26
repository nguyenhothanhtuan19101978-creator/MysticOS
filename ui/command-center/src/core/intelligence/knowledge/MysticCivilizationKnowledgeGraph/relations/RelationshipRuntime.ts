import type { KnowledgeRelationship } from "./RelationshipAnalyzer";
import {
RelationshipGraphStore
} from "../store/RelationshipGraphStore";


export class RelationshipRuntime {


private store =
new RelationshipGraphStore();



connect(
from:string,
to:string,
relation:KnowledgeRelationship["relation"],
strength:number=0.5
){


const edge={

from,

to,

relation,

strength

};


this.store.add(
edge
);


return edge;

}



relations(){

return this.store.all();

}


}
