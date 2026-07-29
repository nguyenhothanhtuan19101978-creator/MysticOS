import type {

    GovernancePrinciple

}

from "./GovernancePrinciple";





export class PrincipleRegistry {



    private principles:

        GovernancePrinciple[];





    constructor(){


        this.principles = [];

    }





    register(

        principle:GovernancePrinciple

    ):void {


        this.principles.push(

            principle

        );

    }





    getAll():

        GovernancePrinciple[] {


        return [

            ...this.principles

        ];

    }





    clear():void {


        this.principles = [];

    }



}





export const principleRegistry =

    new PrincipleRegistry();

