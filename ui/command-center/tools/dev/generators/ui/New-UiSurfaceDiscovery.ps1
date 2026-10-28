$base = "tools/architecture/ui"

New-Item `
-ItemType Directory `
-Force `
-Path $base | Out-Null


$discovery = Join-Path `
$base `
"UiWorkspaceDiscovery.ts"


$writer = Join-Path `
$base `
"UiSurfaceInventoryWriter.ts"


$run = Join-Path `
$base `
"run.ts"



@'
import fs from "fs";
import path from "path";


export class UiWorkspaceDiscovery {


    private ignored = [
        "node_modules",
        "dist",
        ".git",
        "coverage"
    ];


    discover(
        root:string
    ):string[] {


        const result:string[] = [];


        const walk = (
            current:string
        )=>{


            const entries =
                fs.readdirSync(
                    current,
                    {
                        withFileTypes:true
                    }
                );


            for(
                const entry of entries
            ){


                if(
                    this.ignored.includes(
                        entry.name
                    )
                ){
                    continue;
                }


                const target =
                    path.join(
                        current,
                        entry.name
                    );


                if(
                    entry.isDirectory()
                ){

                    walk(target);

                }
                else
                {

                    if(
                        target.endsWith(".tsx") ||
                        target.includes("Surface") ||
                        target.includes("Dashboard") ||
                        target.includes("Provider") ||
                        target.includes("Adapter") ||
                        target.includes("Command")
                    )
                    {
                        result.push(target);
                    }
                }
            }
        };


        walk(root);


        return result;
    }
}
'@ | Set-Content $discovery



@'
import fs from "fs";


export class UiSurfaceInventoryWriter {


    write(
        artifacts:any[]
    ){


        const report = {

            generatedAt:
                new Date()
                .toISOString(),


            totalArtifacts:
                artifacts.length,


            artifacts

        };


        fs.mkdirSync(
            "reports",
            {
                recursive:true
            }
        );


        fs.writeFileSync(

            "reports/ui-surface-inventory.json",

            JSON.stringify(
                report,
                null,
                2
            )

        );


        return report;
    }
}
'@ | Set-Content $writer



@'
import { UiWorkspaceDiscovery }
from "./UiWorkspaceDiscovery";

import { UiSurfaceScanner }
from "./UiSurfaceScanner";

import { UiSurfaceClassifier }
from "./UiSurfaceClassifier";

import { UiSurfaceInventoryWriter }
from "./UiSurfaceInventoryWriter";


const discovery =
    new UiWorkspaceDiscovery();


const scanner =
    new UiSurfaceScanner();


const classifier =
    new UiSurfaceClassifier();


const writer =
    new UiSurfaceInventoryWriter();



const files =
    discovery.discover(
        "src"
    );



const artifacts =
    scanner.scan(
        files
    )
    .map(
        file=>({

            file,

            space:
                classifier.classify(
                    file
                )

        })
    );



const report =
    writer.write(
        artifacts
    );


console.log(
    JSON.stringify(
        report,
        null,
        2
    )
);
'@ | Set-Content $run



Write-Host `
"UI Surface Discovery generator created"