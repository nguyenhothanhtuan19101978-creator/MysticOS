// src/core/civilization/CivilizationEngine.ts


import {

    ResourceManager

}

from "./ResourceManager";


import {

    AgentPopulation

}

from "./AgentPopulation";





export class CivilizationEngine {



private resources:

ResourceManager;



private population:

AgentPopulation;





constructor(){


    this.resources =

        new ResourceManager();



    this.population =

        new AgentPopulation();



}





status(){


    return {


        resources:

        this.resources.all(),



        population:

        this.population.count(),



        timestamp:

        Date.now()



    };



}





resourceManager(){

    return this.resources;

}





agentPopulation(){

    return this.population;

}



}