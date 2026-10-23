import type {

    ConstitutionRule

}

from "./ConstitutionRule";





export class ConstitutionRegistry {



    private rules:

        ConstitutionRule[];





    constructor(){


        this.rules = [];

    }





    register(

        rule:ConstitutionRule

    ):void {


        this.rules.push(

            rule

        );

    }





    getAll():

        ConstitutionRule[] {


        return [

            ...this.rules

        ];

    }





    clear():void {


        this.rules = [];

    }



}





export const constitutionRegistry =

    new ConstitutionRegistry();

