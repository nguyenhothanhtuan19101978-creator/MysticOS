import {
MysticRealityRestoreEngine
}
from "../engine/MysticRealityRestoreEngine";


export class MysticRealityRestoreRuntime {


engine =
new MysticRealityRestoreEngine();



execute(){


return this.engine.restore();


}


}

