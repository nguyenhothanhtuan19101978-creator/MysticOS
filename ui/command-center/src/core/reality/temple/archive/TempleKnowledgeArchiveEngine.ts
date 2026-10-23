
import type {
TempleKnowledgeArtifact
}
from "./TempleKnowledgeArtifact";


export class TempleKnowledgeArchiveEngine {


private knowledge:
TempleKnowledgeArtifact[];



constructor(){

this.knowledge=[];

}



archive(
artifact:TempleKnowledgeArtifact
){

this.knowledge.push(
artifact
);

}



search(){

return this.knowledge;

}


}

