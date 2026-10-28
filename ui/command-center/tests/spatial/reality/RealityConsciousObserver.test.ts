import {
    RealityConsciousObserver
}
from "../../../src/core/spatial/reality/runtime/RealityConsciousObserver";


const observer =
    new RealityConsciousObserver();


const result =
    observer.observe();


if(!result.realityId){

    throw new Error(
        "Reality observer failed"
    );

}


console.log(
    "MCK-SPATIAL-RENDER-019 PASS"
);
