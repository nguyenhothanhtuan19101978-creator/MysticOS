import fs from "fs";

const file =
"tools/architecture/governance/GovernanceResolver.ts";


let content =
fs.readFileSync(
    file,
    "utf8"
);



if(
    !content.includes(
        "resolve("
    )
){

    const marker =
`    filter(
        violations:LayerViolationIdentity[]
    ) {`;


    const method =
`
    resolve(
        violations:LayerViolationIdentity[]
    ) {

        return this.filter(
            violations
        );

    }


`;

    content =
    content.replace(
        marker,
        method + marker
    );


    fs.writeFileSync(
        file,
        content,
        "utf8"
    );


    console.log(
        "✅ GovernanceResolver.resolve() added"
    );

}
else
{

    console.log(
        "ℹ️ resolve already exists"
    );

}

