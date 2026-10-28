import fs from "fs";


const file =
"tools/architecture/run.ts";


let content =
fs.readFileSync(
    file,
    "utf8"
);



const importStatement =
`import {
    GovernanceResolver
} from "./governance/GovernanceResolver";`;



if(
    !content.includes(
        'from "./governance/GovernanceResolver"'
    )
){

    const anchor =
`import {
    ArchitectureIntelligenceRunner
} from "./ArchitectureIntelligenceRunner";`;


    content =
    content.replace(
        anchor,
        anchor + "\n\n" + importStatement
    );


    fs.writeFileSync(
        file,
        content,
        "utf8"
    );


    console.log(
        "✅ GovernanceResolver import repaired"
    );

}
else
{

    console.log(
        "ℹ️ GovernanceResolver import already exists"
    );

}

