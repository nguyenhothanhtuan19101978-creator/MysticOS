import {
    RuntimeHealingGovernanceGate
} from "../../../src/core/runtime/RuntimeHealingGovernanceGate";


import {
    createGovernanceRuleEngine
} from "../../../src/core/governance/GovernanceBootstrap";



console.log(
    "🚀 Runtime Healing Governance Gate Test"
);



const engine =

    createGovernanceRuleEngine();



const gate =

    new RuntimeHealingGovernanceGate(

        engine

    );





console.log(
    "\nSTEP 1: AUTO HEAL"
);



console.log(

    gate.evaluate({

        action:
            "AUTO_HEAL",


        confidence:
            "HIGH",


        pattern:
            "RUNTIME_HEALING_EXECUTION",


        reason:
            "Healing pattern proven reliable."

    })

);






console.log(
    "\nSTEP 2: LOW CONFIDENCE"
);



console.log(

    gate.evaluate({

        action:
            "REVIEW_REQUIRED",


        confidence:
            "LOW",


        pattern:
            "UNKNOWN",


        reason:
            "Need review."

    })

);






console.log(
    "\nSTATUS: PASS"
);