/**
 * MXA-AUTO-001.A.3.3.A.3 FIX
 *
 * Inject Governance Resolver Block
 *
 */

import fs from "fs";


const file =
"tools/architecture/run.ts";


let content =
fs.readFileSync(
    file,
    "utf8"
);



const marker =
`console.log(
    \`Layer violations: \${layerReport.violations.length}\`
);`;



const injection =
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
    governanceResolver.resolve(
        layerReport.violations
    );


console.log(
    \`Effective violations: \${effectiveViolations.length}\`
);`;



if(
    !content.includes(
        "const effectiveViolations"
    )
){

    content =
    content.replace(
        marker,
        injection
    );

}



fs.writeFileSync(
    file,
    content,
    "utf8"
);


console.log(
"✅ Governance Resolver block injected"
);

