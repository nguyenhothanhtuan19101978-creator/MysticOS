// src/core/governance/AuthorityManager.ts


export interface Authority {


    agentId:string;


    role:string;


    level:number;


}





export class AuthorityManager {



private authorities:

Authority[]

=

[];





grant(

    authority:Authority

){


    this.authorities.push(

        authority

    );


}





get(

    agentId:string

){


    return this.authorities.filter(

        item =>

        item.agentId === agentId

    );


}





all(){

    return [

        ...this.authorities

    ];

}



}