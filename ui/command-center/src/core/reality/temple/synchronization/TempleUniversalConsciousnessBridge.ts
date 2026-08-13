
import type {
TempleConsciousnessSignal
}
from "./TempleConsciousnessSignal";


export class TempleUniversalConsciousnessBridge {


private signals:
TempleConsciousnessSignal[];



constructor(){

this.signals=[];

}



connect(
signal:TempleConsciousnessSignal
){

this.signals.push(
signal
);

}



stream(){

return this.signals;

}


}

