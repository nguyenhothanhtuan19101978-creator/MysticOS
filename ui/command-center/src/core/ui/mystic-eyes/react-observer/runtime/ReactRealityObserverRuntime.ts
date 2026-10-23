import {

ReactRealityRegistry

}
from "../registry/ReactRealityRegistry";


import {

ReactRealityObserver

}
from "../observer/ReactRealityObserver";


export class ReactRealityObserverRuntime {


registry =
new ReactRealityRegistry();


observer =
new ReactRealityObserver();



scan(){


return this.observer.observe(

this.registry

);


}


}

