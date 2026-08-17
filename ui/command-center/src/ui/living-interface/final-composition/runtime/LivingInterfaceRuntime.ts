import {

MysticOSLivingInterfaceComposer

}
from "../composition/MysticOSLivingInterfaceComposer";


export class LivingInterfaceRuntime {


private composer =
new MysticOSLivingInterfaceComposer();



activate(){


return this.composer.compose();


}


}

