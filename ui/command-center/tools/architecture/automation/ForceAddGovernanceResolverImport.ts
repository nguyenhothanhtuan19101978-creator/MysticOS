import fs from "fs";

const file =
"tools/architecture/run.ts";

let lines =
fs.readFileSync(
    file,
    "utf8"
).split("\n");


const exists =
lines.some(
    line =>
        line.includes(
            'from "./governance/GovernanceResolver"'
        )
);


if(!exists){

    const index =
        lines.findIndex(
            line =>
                line.includes(
                    'from "./ArchitectureIntelligenceRunner";'
                )
        );


    if(index === -1){

        throw new Error(
            "ArchitectureIntelligenceRunner import not found"
        );

    }


    const block = [
        "",
        "import {",
        "    GovernanceResolver",
        '} from "./governance/GovernanceResolver";'
    ];


    lines.splice(
        index + 1,
        0,
        ...block
    );


    fs.writeFileSync(
        file,
        lines.join("\n"),
        "utf8"
    );


    console.log(
        "✅ GovernanceResolver import inserted"
    );

}
else{

    console.log(
        "ℹ️ GovernanceResolver import already exists"
    );

}

