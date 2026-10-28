import fs from "fs";


const file =
"tools/architecture/run.ts";


let content =
fs.readFileSync(
    file,
    "utf8"
);



const importBlock =
`
import {
    GovernanceResolver
} from "./governance/GovernanceResolver";
`;



if(
    !content.includes(
        "GovernanceResolver"
    )
){

    const anchor =
`import {
    ArchitectureIntelligenceRunner
} from "./ArchitectureIntelligenceRunner";`;


    content =
    content.replace(
        anchor,
        anchor + "\n" + importBlock
    );

}



fs.writeFileSync(
    file,
    content,
    "utf8"
);


console.log(
"✅ GovernanceResolver import injected"
);

