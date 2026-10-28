// src/ui/temple/civilization/CultureMemory.ts


export class CultureMemory {



    store(

        memory:string

    ){



        return {


            memory,


            type:

                "CULTURE_KNOWLEDGE",


            timestamp:

                Date.now()


        };


    }


}