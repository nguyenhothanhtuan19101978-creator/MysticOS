import type {
MysticOSRenderFrameContract
}
from "./MysticOSRenderFrameContract";


export class MysticOSSpatialRenderLoopRuntime {



private running =
false;


private frames:
MysticOSRenderFrameContract[] = [];



start(){

this.running = true;

}



stop(){

this.running = false;

}



tick(
frame:MysticOSRenderFrameContract
){

if(!this.running)
return;


this.frames.push(
frame
);

}



latest(){

return this.frames[
this.frames.length - 1
];

}



status(){

return {


running:
this.running,


frames:
this.frames.length


};


}


}
