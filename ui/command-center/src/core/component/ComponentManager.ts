import {

    componentRegistry

}
from "./ComponentRegistry";



import type {

    Component

}

from "./Component";





class ComponentManager {



    attach(

        component:Component

    ){


        componentRegistry.register(

            component

        );


        console.log(

            "🧩 Component Attached:",

            component.id

        );


        return component;


    }





    get(
        id:string
    ){


        return componentRegistry.get(
            id
        );


    }





    list(){

        return componentRegistry.list();

    }



}



export const componentManager =

new ComponentManager();