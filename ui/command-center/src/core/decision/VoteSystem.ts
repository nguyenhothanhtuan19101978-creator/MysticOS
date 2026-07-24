// src/core/decision/VoteSystem.ts


export interface Vote {


    agentId:string;


    option:string;


    confidence:number;


}





export class VoteSystem {



private votes:

Vote[]

=

[];





submit(

    vote:Vote

){


    this.votes.push(

        vote

    );


}





calculate(){



    const result:

    Record<string,number>

    = {};





    for(

        const vote of this.votes

    ){



        result[vote.option] =

        (

            result[vote.option] ?? 0

        )

        +

        vote.confidence;



    }





    return result;



}





clear(){

    this.votes = [];

}



}