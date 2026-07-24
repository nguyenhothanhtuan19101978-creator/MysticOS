// src/core/society/CouncilManager.ts


import {

    SocietyRegistry

}

from "./SocietyRegistry";



import type {

    AgentProfile

}

from "./AgentProfile";





export class CouncilManager {



private society:

SocietyRegistry;





constructor(){


    this.society =

        new SocietyRegistry();


}





addMember(

    agent:AgentProfile

){


    this.society.add(

        agent

    );


}





members(){


    return this.society.all();

}





leaders(){


    return this.society.findByRole(

        "leader"

    );


}



}