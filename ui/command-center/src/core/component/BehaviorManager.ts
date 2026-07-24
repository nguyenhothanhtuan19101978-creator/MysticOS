import type {

    Behavior

}

from "./Behavior";





class BehaviorManager {



private behaviors:

Map<string,Behavior>

=
new Map();





register(

    behavior:Behavior

){


    this.behaviors.set(

        behavior.id,

        behavior

    );


}





execute(

    id:string

){


    const behavior =

    this.behaviors.get(
        id
    );



    if(behavior){

        behavior.execute();

    }


}



}



export const behaviorManager =

new BehaviorManager();