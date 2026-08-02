/**
 * MysticOS Constitution Registry
 *
 * Stores and manages
 * constitutional rules.
 */


import type {

    ConstitutionRule

} from "./ConstitutionTypes";



export class ConstitutionRegistry {


    private rules:
        Map<string, ConstitutionRule>;



    constructor(){

        this.rules =
            new Map();

    }



    register(

        rule:ConstitutionRule

    ){

        this.rules.set(
            rule.id,
            rule
        );

    }



    get(

        id:string

    ){

        return this.rules.get(id);

    }



    list(){

        return Array.from(
            this.rules.values()
        );

    }


}
