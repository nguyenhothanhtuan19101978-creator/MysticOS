
import {
LivingWorldIntegrationSurface
}
from "./LivingWorldIntegrationSurface";


export class LivingWorldPresenceBridge {


constructor(
private surface:
LivingWorldIntegrationSurface
){}



connect(){

this.surface.subscribe(
event=>{

console.log(
"[TEMPLE PRESENCE]",
event.type
);

}
);

}


}


