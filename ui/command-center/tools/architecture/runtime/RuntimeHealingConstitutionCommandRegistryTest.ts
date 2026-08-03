/**
 * Runtime Healing Constitution Command Registry Test
 */



import {

    runtimeHealingConstitutionCommandRegistry

}
from "../../../src/core/runtime/RuntimeHealingConstitutionCommandRegistry";







console.log(
    "📚 Runtime Healing Constitution Command Registry Test"
);







console.log(
    "\nSTEP 1: DISCOVER COMMANDS"
);





const commands =

    runtimeHealingConstitutionCommandRegistry.list();






console.log(commands);







console.log(
    "\nSTEP 2: FIND STATUS COMMAND"
);





const command =

runtimeHealingConstitutionCommandRegistry.find(

    "constitution.runtime.healing.status"

);






console.log(command);







console.log(
    "\nSTEP 3: VERIFY REGISTRY"
);





if(

    commands.length === 3 &&

    command?.readonly === true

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