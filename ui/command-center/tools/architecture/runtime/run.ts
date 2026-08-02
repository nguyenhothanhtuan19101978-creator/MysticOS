import {
    RuntimeDiscoveryRunner
} from "./RuntimeDiscoveryRunner";


import {
    RuntimeDiscoveryEvidence
} from "./RuntimeDiscoveryEvidence";



console.log(
    "🚀 MysticOS Runtime Discovery Started"
);




const runtimeRoot =
    "src/core/runtime";





const result =
    RuntimeDiscoveryRunner.run({

        root:
            runtimeRoot

    });





const evidence =
    new RuntimeDiscoveryEvidence();





evidence.save(

    result.report

);






console.log(
    ""
);



console.log(
    "Runtime Discovery Report"
);



console.log(
    "------------------------"
);



console.log(
    `Files: ${result.report.summary.files}`
);



console.log(
    `Domains: ${result.report.summary.domains}`
);



console.log(
    `Unknown: ${result.report.unknownFiles}`
);


console.log(
    `Inferred: ${result.report.unknownAnalysis.inferred}`
);


console.log(
    `Unresolved: ${result.report.unknownAnalysis.unresolved}`
);



console.log(
    `Health: ${result.report.health}`
);



console.log(
    ""
);



console.log(
    "✅ Runtime Evidence Saved"
);

