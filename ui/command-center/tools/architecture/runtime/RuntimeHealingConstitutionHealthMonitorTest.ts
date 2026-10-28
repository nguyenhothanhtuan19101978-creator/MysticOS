/**
 * Runtime Healing Constitution Health Monitor Test
 */



import {

    runtimeHealingConstitutionHealthMonitor

}
from "../../../src/core/runtime/RuntimeHealingConstitutionHealthMonitor";






console.log(
    "❤️ Runtime Healing Constitution Health Monitor Test"
);






console.log(
    "\nSTEP 1: EVALUATE HEALTH"
);





const health =

runtimeHealingConstitutionHealthMonitor.evaluate();







console.log(health);







console.log(
    "\nSTEP 2: VERIFY HEALTH"
);





if(

    health.score >= 80 &&

    health.status === "HEALTHY" &&

    health.riskLevel === "LOW"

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