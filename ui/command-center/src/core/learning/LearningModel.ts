// src/core/learning/LearningModel.ts


export interface LearningModel {


    entityId:string;


    experienceCount:number;


    successRate:number;


    knowledge:Record<string,unknown>;


}