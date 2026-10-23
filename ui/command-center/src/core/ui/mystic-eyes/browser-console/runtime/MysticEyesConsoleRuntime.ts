import {

BrowserConsoleObserver

}
from "../capture/BrowserConsoleObserver";


export class MysticEyesConsoleRuntime {


observer =
new BrowserConsoleObserver();



activate(){


this.observer.start();



return {


status:
"LISTENING",


target:
"Browser Console"


};


}



snapshot(){


return this.observer.capture();


}


}

