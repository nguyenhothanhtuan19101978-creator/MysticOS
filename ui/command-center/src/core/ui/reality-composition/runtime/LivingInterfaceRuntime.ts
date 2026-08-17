import {
LivingInterfaceComposer
}
from "../composition/LivingInterfaceComposer";


export class LivingInterfaceRuntime {


private composer =
new LivingInterfaceComposer();



compose(surface:string){

return this.composer.build(
surface
);

}


}
