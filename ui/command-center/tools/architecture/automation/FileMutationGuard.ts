/**
 * MysticOS Architecture Automation
 *
 * Safe File Mutation Guard
 *
 * MXA-AUTO-001.A.3.3.A.2
 */

import fs from "fs";
import path from "path";

export class FileMutationGuard {

    backup(file:string){

        const backupPath =
            file + ".backup";

        fs.copyFileSync(
            file,
            backupPath
        );

        return backupPath;
    }


    write(
        file:string,
        content:string
    ){

        const directory =
            path.dirname(file);

        if(!fs.existsSync(directory)){
            fs.mkdirSync(
                directory,
                {
                    recursive:true
                }
            );
        }

        fs.writeFileSync(
            file,
            content,
            "utf8"
        );
    }

}
