import type {

    MysticOSSpaceExpansionContract

}
from "../contracts/MysticOSSpaceExpansionContract";



export class MysticOSSpaceRegistry {


    private spaces:

        MysticOSSpaceExpansionContract[];



    constructor(){

        this.spaces = [];

    }



    register(

        space:
            MysticOSSpaceExpansionContract

    ){

        this.spaces.push(space);

    }



    getAll(){

        return this.spaces;

    }



}