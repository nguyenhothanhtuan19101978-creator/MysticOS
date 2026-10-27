/**
 * MysticOS Council Script Installer
 *
 * MXA-AUTO-001.A.4.2
 *
 * Automatically registers Council commands.
 */

import fs from "fs";
import path from "path";


const packagePath =
    path.resolve(
        "package.json"
    );


const backupPath =
    path.resolve(
        "package.json.backup"
    );



const packageJson =
    JSON.parse(
        fs.readFileSync(
            packagePath,
            "utf8"
        )
    );



fs.copyFileSync(
    packagePath,
    backupPath
);



const scripts =
    packageJson.scripts || {};



const councilScripts =
{

    "council:start":
        "tsx tools/council/start.ts",


    "council:status":
        "tsx tools/council/status.ts",


    "council:review":
        "tsx tools/council/review/index.ts"

};



for(
    const [name,command]
    of Object.entries(councilScripts)
){

    if(
        !scripts[name]
    ){

        scripts[name] =
            command;

        console.log(
            "Added:",
            name
        );

    }
    else
    {

        console.log(
            "Exists:",
            name
        );

    }

}



packageJson.scripts =
    scripts;



fs.writeFileSync(
    packagePath,
    JSON.stringify(
        packageJson,
        null,
        2
    ),
    "utf8"
);



console.log(
    "✅ Council scripts registered"
);


console.log(
    "Backup:",
    backupPath
);
