
import type {
TempleGenesisArtifact
}
from "./TempleGenesisArtifact";


export class TempleGenesisRegistry {


private artifacts:
TempleGenesisArtifact[];



constructor(){

this.artifacts=[];

}



register(
artifact:TempleGenesisArtifact
){

this.artifacts.push(
artifact
);

}



list(){

return this.artifacts;

}


}

