/**
 * MysticOS Architecture Status Reader
 *
 * MXA-AUTO-002.A.3
 *
 * Read only architecture evidence.
 */

import fs from "fs";
import path from "path";


export class ArchitectureStatusReader {


    read(){


        const reportFile =
            path.resolve(
                "architecture-report.json"
            );


        if(
            !fs.existsSync(reportFile)
        ){

            return {

                available:false,

                status:
                    "UNKNOWN"

            };

        }


        const report =
            JSON.parse(
                fs.readFileSync(
                    reportFile,
                    "utf8"
                )
            );


        return {

            available:true,

            status:
                this.evaluate(
                    report
                ),

            summary:
            {

                files:
                    report.summary?.files ?? 0,


                cycles:
                    report.summary?.cycles ?? 0,


                violations:
                    report.summary?.violations ?? 0

            }

        };


    }



    private evaluate(report:any){


        const cycles =
            report.summary?.cycles ?? 0;


        const violations =
            report.summary?.violations ?? 0;


        if(
            cycles === 0 &&
            violations === 0
        ){

            return "PASS";

        }


        return "CHECK_REQUIRED";


    }


}
