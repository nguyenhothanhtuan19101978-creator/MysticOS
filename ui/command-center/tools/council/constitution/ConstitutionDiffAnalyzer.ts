import type { ConstitutionSnapshot } from "./ConstitutionSnapshot";

/**
 * MysticOS Constitution Diff Analyzer
 *
 * MXA-AUTO-002.B.11
 */


export class ConstitutionDiffAnalyzer {



    compare(
        oldVersion: Pick<ConstitutionSnapshot, "version">,
        newVersion: Pick<ConstitutionSnapshot, "version">
    ){


        const changes = [];



        if(
            oldVersion.version
            !==
            newVersion.version
        ){

            changes.push({

                type:
                    "VERSION_CHANGE",

                from:
                    oldVersion.version,

                to:
                    newVersion.version

            });

        }



        return {


            compared:
                true,


            changes,


            risk:

                changes.length > 0
                ?
                "REVIEW_REQUIRED"
                :
                "NONE"


        };


    }


}
