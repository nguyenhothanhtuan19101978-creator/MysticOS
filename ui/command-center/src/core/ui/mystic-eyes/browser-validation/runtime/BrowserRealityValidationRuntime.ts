import {

BrowserSnapshotCollector

}
from "../snapshot/BrowserSnapshotCollector";


import {

VisualRealityValidator

}
from "../validator/VisualRealityValidator";



export class BrowserRealityValidationRuntime {


collector =
new BrowserSnapshotCollector();


validator =
new VisualRealityValidator();



execute(){


const snapshot =
this.collector.capture();


return this.validator.validate(snapshot);


}


}

