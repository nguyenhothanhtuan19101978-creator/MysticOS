/**
 * Runtime Healing Constitution Health History Test
 */



import {

    runtimeHealingConstitutionHealthMonitor

}
from "../../../src/core/runtime/RuntimeHealingConstitutionHealthMonitor";


import {

    runtimeHealingConstitutionHealthHistory

}
from "../../../src/core/runtime/RuntimeHealingConstitutionHealthHistory";







console.log(
    "📈 Runtime Healing Constitution Health History Test"
);







console.log(
    "\nSTEP 1: CREATE HEALTH SNAPSHOT"
);





const health =

runtimeHealingConstitutionHealthMonitor.evaluate();






runtimeHealingConstitutionHealthHistory.record(

    health

);







console.log(
    "\nSTEP 2: READ HISTORY"
);





const history =

runtimeHealingConstitutionHealthHistory.getAll();






console.log(history);







console.log(
    "\nSTEP 3: VERIFY HISTORY"
);





if(

    history.length === 1 &&

    history[0].score >= 80

){

    console.log(
        "\nSTATUS: PASS"
    );


}

else {


    console.log(
        "\nSTATUS: FAIL"
    );


}