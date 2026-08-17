import {
getRealityBindings
}
from "./RealitySurfaceBindingRegistry";


export class RealitySurfaceBindingRuntime {


bind(){


return getRealityBindings()
.map(
(item)=>({

...item,

connected:true

})

);


}


}
