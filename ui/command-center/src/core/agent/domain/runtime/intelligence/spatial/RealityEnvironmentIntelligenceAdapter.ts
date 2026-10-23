import {
    RealityEnvironmentScanner
}
from "../../../../../spatial/reality/runtime/RealityEnvironmentScanner";


import type {
    RealityEnvironmentState
}
from "../../../../../spatial/reality/intelligence/RealityEnvironmentState";


export class RealityEnvironmentIntelligenceAdapter {


    private readonly scanner:
        RealityEnvironmentScanner;



    constructor(){

        this.scanner =
            new RealityEnvironmentScanner();

    }



    getContext():
        RealityEnvironmentState {

        return this.scanner.scan();

    }


    observe():
        RealityEnvironmentState {

        return this.getContext();

    }


}