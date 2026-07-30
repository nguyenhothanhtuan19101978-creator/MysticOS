/**
 * Mystic Eye Lesson Memory Store
 *
 * MXA-EYE-002.A.2
 *
 * Responsibility:
 * Persist extracted lessons.
 *
 * No decision authority.
 */


import fs from "fs";


export class LessonMemoryStore {


    private file =
    "docs/mystic-eye/learning/lesson-history.json";



    save(
        lesson:any
    ){


        let history:any[] = [];



        if(
            fs.existsSync(this.file)
        ){

            history = JSON.parse(

                fs.readFileSync(
                    this.file,
                    "utf8"
                )

            );

        }



        history.push({

            timestamp:
                new Date().toISOString(),

            lesson

        });



        fs.writeFileSync(

            this.file,

            JSON.stringify(
                history,
                null,
                2
            ),

            "utf8"

        );



        return {


            saved:
                true,


            count:
                history.length


        };


    }



    load(){


        if(
            !fs.existsSync(this.file)
        ){

            return [];

        }



        return JSON.parse(

            fs.readFileSync(
                this.file,
                "utf8"
            )

        );


    }


}
