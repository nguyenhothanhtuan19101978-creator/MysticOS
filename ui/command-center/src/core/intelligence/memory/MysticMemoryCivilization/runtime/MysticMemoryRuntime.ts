import {CheckpointMemoryStore}
from "../stores/CheckpointMemoryStore";


export class MysticMemoryRuntime{


readonly checkpoints =
new CheckpointMemoryStore();


initialize(){

this.checkpoints.rememberCheckpoint(

"f4b99618",

"MCK-REALITY-3D-VISUAL-016"

);

}


snapshot(){

return {

checkpoints:
this.checkpoints.all()

};

}


}
