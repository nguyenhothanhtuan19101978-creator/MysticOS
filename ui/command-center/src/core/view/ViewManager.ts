// src/core/view/ViewManager.ts


import {
    ViewController
}
from "./ViewController";



class ViewManager {



private controllers:

Map<string,ViewController>

=
new Map();





register(
    id:string,
    controller:ViewController
){


    this.controllers.set(
        id,
        controller
    );


}





get(
    id:string
){


    return this.controllers.get(
        id
    );


}



}



export const viewManager =

new ViewManager();