import type {
    Component
}
from "./Component";



class ComponentRegistry {


    private components:

    Map<string,Component>

    =
    new Map();





    register(
        component:Component
    ){


        this.components.set(

            component.id,

            component

        );


    }





    get(
        id:string
    ){


        return this.components.get(
            id
        );


    }





    list(){

        return [

            ...this.components.values()

        ];

    }


}



export const componentRegistry =

new ComponentRegistry();