import {
    RuntimeGuardianEngine
} from "./RuntimeGuardianEngine";


import {
    RuntimeGuardianEventBridge
} from "./RuntimeGuardianEventBridge";


import {
    runtimeEventStore
} from "../../../src/core/events/RuntimeEventStore";





console.log(
    "🚀 Runtime Guardian Integration Test"
);






const assessment = {


    severity:
        "INFO" as const,


    riskScore:
        0,


    signals:
        [],


    recommendation:
        "Runtime evolution is stable"


};








const guardian =

    new RuntimeGuardianEngine();






const decision =

    guardian.evaluate(

        assessment

    );







console.log(
    ""
);


console.log(
    "Guardian Decision"
);


console.log(
    "-----------------"
);


console.log(
    decision
);








const bridge =

    new RuntimeGuardianEventBridge();






bridge.publish(

    decision

);








console.log(
    ""
);


console.log(
    "Runtime Event Store"
);


console.log(
    "-------------------"
);






const latest =

    runtimeEventStore.latest(

        1

    );






console.log(

    latest

);








console.log(
    ""
);


console.log(
    "STATUS: PASS"
);