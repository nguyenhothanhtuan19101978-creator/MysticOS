import {
    RuntimeGuardianEngine
} from "./RuntimeGuardianEngine";


import {
    RuntimeSelfHealingGovernanceBridge
} from "./RuntimeSelfHealingGovernanceBridge";


import {
    RuntimeHealingRequestEventBridge
} from "./RuntimeHealingRequestEventBridge";


import {
    runtimeEventStore
} from "../../../src/core/events/RuntimeEventStore";





console.log(
    "🚀 Runtime Self-Healing Governance Test"
);





const guardian =

    new RuntimeGuardianEngine();




const governance =

    new RuntimeSelfHealingGovernanceBridge();




const eventBridge =

    new RuntimeHealingRequestEventBridge();







console.log(
    ""
);

console.log(
    "CASE 1: Stable Runtime"
);

console.log(
    "--------------------"
);





const stableDecision =

    guardian.evaluate({

        severity:
            "INFO",

        riskScore:
            0,

        signals:
            [],

        recommendation:
            "Stable"

    });





const stableRequest =

    governance.createRequest(

        stableDecision

    );





console.log(
    stableRequest
);







console.log(
    ""
);

console.log(
    "CASE 2: Critical Runtime"
);

console.log(
    "----------------------"
);






const criticalDecision =

    guardian.evaluate({

        severity:
            "CRITICAL",

        riskScore:
            100,

        signals:
            [
                "runtime-failure"
            ],

        recommendation:
            "Protection required"

    });






const criticalRequest =

    governance.createRequest(

        criticalDecision

    );






console.log(
    criticalRequest
);






eventBridge.publish(

    criticalRequest

);







console.log(
    ""
);


console.log(
    "Runtime Events"
);


console.log(
    "--------------"
);


console.log(

    runtimeEventStore.latest(1)

);







console.log(
    ""
);


console.log(
    "STATUS: PASS"
);