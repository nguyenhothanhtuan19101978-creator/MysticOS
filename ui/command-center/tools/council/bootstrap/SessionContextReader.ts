/**
 * MysticOS Session Context Reader
 *
 * MXA-AUTO-002.A.1
 *
 * Read only previous session information.
 */


import fs from "fs";
import path from "path";


export class SessionContextReader {


    read(){

        const file =
            path.resolve(
                "docs/council/reviews/latest-review.json"
            );


        if(
            !fs.existsSync(file)
        ){

            return {
                available:false
            };

        }


        return {

            available:true,

            data:
                JSON.parse(
                    fs.readFileSync(
                        file,
                        "utf8"
                    )
                )

        };

    }


}
