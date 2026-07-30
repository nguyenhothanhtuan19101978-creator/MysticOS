/**
 * MXA-AUTO-001.A.3.3.A.3
 *
 * Governance Pipeline Integrator
 *
 * Auto connects GovernanceResolver
 * into Architecture Runner
 */

import fs from "fs";

const file =
"tools/architecture/run.ts";


let content =
fs.readFileSync(
    file,
    "utf8"
);



if(
    !content.includes(
        "GovernanceResolver"
    )
){

    content =
content.replace(
`import {
    RegressionGuard
} from "./RegressionGuard";`,
`
import {
    RegressionGuard
} from "./RegressionGuard";

import {
    GovernanceResolver
} from "./governance/GovernanceResolver";`
);


}



if(
    !content.includes(
        "effectiveViolations"
    )
){

content =
content.replace(
`console.log(
    \`Layer violations: \${layerReport.violations.length}\`
);`,
`
console.log(
    \`Layer violations: \${layerReport.violations.length}\`
);


// =====================================
// Governance Resolution
// =====================================

const governanceResolver =
    new GovernanceResolver();


const effectiveViolations =
    governanceResolver.filter(
        layerReport.violations
    );


console.log(
    \`Effective violations: \${effectiveViolations.length}\`
);
`
);


}



content =
content.replace(
`layerViolations:
        architectureReport.layerViolations.length`,
`
layerViolations:
        effectiveViolations.length`
);



fs.writeFileSync(
    file,
    content,
    "utf8"
);


console.log(
"✅ GovernanceResolver integrated into run.ts"
);

