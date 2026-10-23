import {
WorldLayerComposer
}
from "./WorldLayerComposer";


import {
SurfaceCompositionEngine
}
from "./SurfaceCompositionEngine";


export class LivingInterfaceComposer {


worlds =
new WorldLayerComposer();


surface =
new SurfaceCompositionEngine();



build(name:string){


return {


interface:name,


worlds:
this.worlds.compose(),


surface:
this.surface.compose(name)


};


}


}
