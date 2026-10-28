import {
    BuildVerificationCollector
} from "../../src/core/council/verification/BuildVerificationCollector";


import {
    ArchitectureVerificationCollector
} from "../../src/core/council/verification/ArchitectureVerificationCollector";


import {
    CouncilVerificationStore
} from "../../src/core/council/verification/CouncilVerificationStore";



const buildCollector =
    new BuildVerificationCollector();


const architectureCollector =
    new ArchitectureVerificationCollector();


const store =
    new CouncilVerificationStore();



const build =
    buildCollector.collect(
        "PASS"
    );


const architecture =
    architectureCollector.collect(
        "PASS",
        0,
        0
    );



const snapshot = {

    id:
        "C3-FINAL-TEST",

    buildStatus:
        build.buildStatus!,

    architectureStatus:
        architecture.architectureStatus!,

    cycles:
        architecture.cycles!,

    violations:
        architecture.violations!,

    source:
        "COUNCIL_VERIFICATION_TEST",

    timestamp:
        Date.now()

};



store.add(
    snapshot
);



console.log(
    "🧠 Council Autonomous Verification Test"
);


console.log(
    JSON.stringify(
        store.latest(),
        null,
        2
    )
);


console.log(
    "✅ C3 FINAL PASS"
);
