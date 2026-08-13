import {
    RealityConsciousObserver
}
from "./RealityConsciousObserver";


export class RealityEnvironmentScanner {

    private observer =
        new RealityConsciousObserver();


    scan(){

        return this.observer.observe();

    }

}
