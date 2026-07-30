import fs from "fs";


const file =
"tools/architecture/run.ts";


let lines =
fs.readFileSync(
    file,
    "utf8"
)
.split("\n");



const hasResolver =
lines.some(
    line =>
    line.includes(
        "const effectiveViolations"
    )
);



if(!hasResolver){


    const start =
    lines.findIndex(
        line =>
        line.includes(
            "const architectureReport ="
        )
    );


    if(start === -1){

        throw new Error(
            "ArchitectureReport anchor not found"
        );

    }



    const block = [

"",
"// =====================================",
"// Governance Resolution",
"// =====================================",
"",
"const governanceResolver =",
"    new GovernanceResolver();",
"",
"",
"const effectiveViolations =",
"    governanceResolver.resolve(",
"        layerReport.violations",
"    );",
"",
"",
"console.log(",
"    `Effective violations: ${effectiveViolations.length}`",
");",
""

];


    lines.splice(
        start,
        0,
        ...block
    );


}



fs.writeFileSync(
    file,
    lines.join("\n"),
    "utf8"
);


console.log(
"✅ Governance Resolver block inserted by line position"
);

