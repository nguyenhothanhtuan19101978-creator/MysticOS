import fs from "fs";

const file =
"tools/architecture/run.ts";


let content =
fs.readFileSync(
    file,
    "utf8"
);


// add import

if(
 !content.includes(
 "ViolationIdentityMapper"
 )
){

content =
content.replace(
`import {
    GovernanceResolver
} from "./governance/GovernanceResolver";`,
`import {
    GovernanceResolver
} from "./governance/GovernanceResolver";

import {
    ViolationIdentityMapper
} from "./governance/ViolationIdentityMapper";`
);

}


// replace block

content =
content.replace(
`const governanceResolver =
    new GovernanceResolver();


const effectiveViolations =
    governanceResolver.resolve(
        layerReport.violations
    );`,
`const violationIdentityMapper =
    new ViolationIdentityMapper();


const governanceResolver =
    new GovernanceResolver();


const violationIdentities =
    violationIdentityMapper.mapMany(
        layerReport.violations
    );


const effectiveViolations =
    governanceResolver.resolve(
        violationIdentities
    );`
);


fs.writeFileSync(
    file,
    content,
    "utf8"
);


console.log(
"✅ Governance Identity Pipeline Connected"
);

