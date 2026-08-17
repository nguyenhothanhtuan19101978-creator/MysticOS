import {

CommandCenterSpatialLayoutEngine

}
from "../layout/CommandCenterSpatialLayoutEngine";


export class CommandCenterSpatialRuntime {


private engine =
new CommandCenterSpatialLayoutEngine();



activate(){


return this.engine.compose();


}


}

