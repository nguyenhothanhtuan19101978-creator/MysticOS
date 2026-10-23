import type {

    ImprovementProposal

}

from "./ImprovementProposal";





export class ImprovementHistory {



    private history:

        ImprovementProposal[];





    constructor(){


        this.history = [];

    }





    add(

        proposal:ImprovementProposal

    ):void {


        this.history.push(

            proposal

        );

    }





    getAll():

        ImprovementProposal[] {


        return [

            ...this.history

        ];

    }





    clear():void {


        this.history = [];

    }


}





export const improvementHistory =

    new ImprovementHistory();

