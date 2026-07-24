// src/core/governance/GovernanceEngine.ts


import type {

    Rule

}

from "./Rule";


import type {

    Policy

}

from "./Policy";


import {

    AuthorityManager

}

from "./AuthorityManager";





export class GovernanceEngine {



private rules:

Rule[]

=

[];




private policies:

Policy[]

=

[];




private authority:

AuthorityManager;





constructor(){


    this.authority =

        new AuthorityManager();


}





addRule(

    rule:Rule

){


    this.rules.push(

        rule

    );


}





addPolicy(

    policy:Policy

){


    this.policies.push(

        policy

    );


}





evaluate(){



    return {


        rules:

        this.rules.length,



        policies:

        this.policies.length,



        timestamp:

        Date.now()



    };



}





authorityManager(){


    return this.authority;


}





rulesList(){

    return [

        ...this.rules

    ];

}





policiesList(){

    return [

        ...this.policies

    ];

}



}