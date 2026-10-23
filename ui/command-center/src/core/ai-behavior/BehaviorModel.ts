// src/core/ai-behavior/BehaviorModel.ts


export interface BehaviorModel {


    id:string;


    name:string;


    goal:string;


    priority:number;


    enabled:boolean;


    execute():

        void;


}