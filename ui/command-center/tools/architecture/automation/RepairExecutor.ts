/**
 * MysticOS Architecture Automation
 *
 * Repair Executor
 *
 * MXA-AUTO-001.A.3.3.A.2
 */

import fs from "fs";

import {
    RepairAction
} from "./RepairAction";

import {
    FileMutationGuard
} from "./FileMutationGuard";


export class RepairExecutor {

    private guard:
    FileMutationGuard;


    constructor(){

        this.guard =
            new FileMutationGuard();

    }


    execute(
        actions:RepairAction[]
    ){

        const results:string[]=[];


        for(
            const action of actions
        ){

            if(
                !fs.existsSync(
                    action.targetFile
                )
            ){
                results.push(
                    `SKIP ${action.targetFile}`
                );
                continue;
            }


            this.guard.backup(
                action.targetFile
            );


            results.push(
                `READY ${action.id}: ${action.description}`
            );

        }


        return results;

    }

}
