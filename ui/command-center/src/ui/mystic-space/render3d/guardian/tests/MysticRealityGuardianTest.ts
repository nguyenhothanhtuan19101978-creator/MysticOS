import {

MysticRealityRendererGuardian

}

from "../runtime/MysticRealityRendererGuardian";


const guardian =
new MysticRealityRendererGuardian();


guardian.markLost();


console.log(

"MCK-UI-REALIZATION-008.5",

guardian.getState()

);

guardian.recover();


console.log(

guardian.getState()

);

