import type {

    CapabilityDefinition

}

from "./CapabilityDefinition";





export class CapabilityRegistry {



    private capabilities:

    CapabilityDefinition[] = [];





    register(

        capability:CapabilityDefinition

    ){


        this.capabilities.push(capability);


    }





    discover(

        category:string

    ):

    CapabilityDefinition[] {



        return this.capabilities.filter(


            capability =>

                capability.category === category


        );



    }





    list(){

        return this.capabilities;

    }



}





export const capabilityRegistry =

    new CapabilityRegistry();

