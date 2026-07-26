/**
 * Sentinel Memory
 *
 * Stores governance observations
 */


export class SentinelMemory {



    private events:string[] = [];







    record(

        event:string

    ){


        this.events.push(

            event

        );


    }








    search(

        keyword:string

    ){


        return this.events.filter(

            item =>

            item.includes(keyword)

        );


    }








    list(){

        return [

            ...this.events

        ];

    }


}