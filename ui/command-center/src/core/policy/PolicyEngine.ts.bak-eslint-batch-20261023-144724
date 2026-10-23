// src/core/policy/PolicyEngine.ts


import {

    PolicyEvaluator

}

from "./PolicyEvaluator";


import type {

    PolicyContext

}

from "./PolicyContext";





export class PolicyEngine {



private evaluator:

PolicyEvaluator;



private policies:

any[]

=

[];





constructor(){


    this.evaluator =

        new PolicyEvaluator();


}





register(

    policy:any

){


    this.policies.push(

        policy

    );


}





evaluate(

    context:PolicyContext

){


    return this.evaluator.evaluate(

        context,

        this.policies

    );


}





list(){

    return [

        ...this.policies

    ];

}



}