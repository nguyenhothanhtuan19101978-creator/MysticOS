import fs from "fs";

const file =
"tools/architecture/run.ts";


let content =
fs.readFileSync(
    file,
    "utf8"
);


const target =
`import {
    ArchitectureIntelligenceRunner
} from "./ArchitectureIntelligenceRunner";`;


const addition =
`

import {
    GovernanceResolver
} from "./governance/GovernanceResolver";`;



if(
    !content.includes(
        'from "./governance/GovernanceResolver"'
    )
){

    content =
    content.replace(
        target,
        target + addition
    );


    fs.writeFileSync(
        file,
        content,
        "utf8"
    );


    console.log(
        "✅ GovernanceResolver import added"
    );

}
else
{

    console.log(
        "ℹ️ GovernanceResolver import already exists"
    );

}

