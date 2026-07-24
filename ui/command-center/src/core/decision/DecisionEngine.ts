// src/core/decision/DecisionEngine.ts


import {

    VoteSystem

}

from "./VoteSystem";


import type {

    Proposal

}

from "./Proposal";


import {

    DecisionStatus

}

from "./Decision";





export class DecisionEngine {



private voting: VoteSystem;





constructor(){


    this.voting =

        new VoteSystem();


}





evaluate(

    proposal: Proposal | Proposal[]

){



    const currentProposal =

        Array.isArray(proposal)

        ?

        proposal[0]

        :

        proposal;





    const scores =

        this.voting.calculate();





    const entries =

        Object.entries(

            scores

        );





    entries.sort(

        (

            a,

            b

        ) =>

            b[1] - a[1]

    );





    const winner =

        entries[0];





    return {



        id:

        crypto.randomUUID(),




        proposalId:

        currentProposal?.id ?? "",




        result:

        winner?.[0] ?? "",




        confidence:

        winner?.[1] ?? 0,




        priority:

        0.5,




        reward:

        0.5,




        risk:

        0.5,




        status:

        winner

        ?

        DecisionStatus.APPROVED

        :

        DecisionStatus.PENDING,




        timestamp:

        Date.now()



    };



}





voteSystem(){


    return this.voting;


}



}





// Global Decision Engine instance

export const decisionEngine =

    new DecisionEngine();