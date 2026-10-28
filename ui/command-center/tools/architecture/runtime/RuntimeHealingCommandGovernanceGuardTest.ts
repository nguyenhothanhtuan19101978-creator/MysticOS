/**
 * Runtime Healing Command Governance Guard Test
 */



import {

    runtimeHealingCommandGovernanceGuard

}
from "../../../src/core/runtime/RuntimeHealingCommandGovernanceGuard";







console.log(
    "🛡 Runtime Healing Command Governance Guard Test"
);







console.log(
    "\nSTEP 1: VALID READ REQUEST"
);





const allow =

runtimeHealingCommandGovernanceGuard.validate(

    "constitution.runtime.healing.status",

    "READ"

);






console.log(allow);







console.log(
    "\nSTEP 2: EXECUTION ATTEMPT"
);





const deny =

runtimeHealingCommandGovernanceGuard.validate(

    "constitution.runtime.healing.status",

    "EXECUTE"

);






console.log(deny);







console.log(
    "\nSTEP 3: UNKNOWN COMMAND"
);





const unknown =

runtimeHealingCommandGovernanceGuard.validate(

    "constitution.runtime.healing.delete",

    "READ"

);






console.log(unknown);







console.log(
    "\nSTEP 4: VERIFY GOVERNANCE"
);





if(

    allow.decision === "ALLOW" &&

    deny.decision === "DENY" &&

    unknown.decision === "DENY"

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