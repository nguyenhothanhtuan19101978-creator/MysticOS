/**
 * MXA-AUTO-001.A.3.3.A.3
 *
 * Governance Pipeline Integrator v2
 */

import fs from "fs";

const target =
"tools/architecture/run.ts";


let source =
fs.readFileSync(
    target,
    "utf8"
);


// 1. Add import

if(
    !source.includes(
        "GovernanceResolver"
    )
){

source =
source.replace(
`import {
    RegressionGuard
} from "./RegressionGuard";`,
`import {
    RegressionGuard
} from "./RegressionGuard";

import {
    GovernanceResolver
} from "./governance/GovernanceResolver";`
);

}


// 2. Add resolver

if(
    !source.includes(
        "effectiveViolations"
    )
){

source =
source.replace(
`console.log(
    \`Layer violations: \${layerReport.violations.length}\`
);`,
`console.log(
    \`Layer violations: \${layerReport.violations.length}\`
);


// =====================================
// Governance Resolver
// =====================================

const governanceResolver =
    new GovernanceResolver();


const effectiveViolations =
    governanceResolver.resolve(
        layerReport.violations
    );


console.log(
    \`Effective violations: \${effectiveViolations.length}\`
);`
);

}


// 3. Replace regression metric

source =
source.replace(
"architectureReport.layerViolations.length",
"effectiveViolations.length"
);


fs.writeFileSync(
    target,
    source,
    "utf8"
);


console.log(
"✅ MXA Governance Pipeline Connected"
);

