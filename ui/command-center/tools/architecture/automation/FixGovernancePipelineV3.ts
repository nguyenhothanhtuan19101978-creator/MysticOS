/**
 * MXA-AUTO-001.A.3.3.A.3
 *
 * Governance Pipeline Fix v3
 */

import fs from "fs";


const file =
"tools/architecture/run.ts";


let content =
fs.readFileSync(
    file,
    "utf8"
);



const anchor =
`console.log(
    \`Layer violations: \${layerReport.violations.length}\`
);`;



const block =
`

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
);
`;



if(
    !content.includes(
        "const effectiveViolations"
    )
){

    content =
    content.replace(
        anchor,
        anchor + block
    );

}



fs.writeFileSync(
    file,
    content,
    "utf8"
);


console.log(
"✅ Governance Pipeline v3 applied"
);

