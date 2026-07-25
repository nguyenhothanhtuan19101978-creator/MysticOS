// src/core/runtime/RuntimeCollectiveDecision.ts


/**
 * Runtime Collective Decision
 *
 * MCK-002.4.3
 *
 * Multi-agent decision aggregation.
 */



export type DecisionVoteType =

    | "APPROVE"

    | "REJECT"

    | "NEUTRAL";







export interface AgentDecisionVote {


    id:string;


    agentId:string;


    decision:string;


    vote:
        DecisionVoteType;


    confidence:number;


    reason:string;


    timestamp:number;


}







export interface CollectiveDecisionResult {


    decision:string;


    score:number;


    consensus:boolean;


    totalVotes:number;


    approved:number;


    rejected:number;


    neutral:number;


    timestamp:number;


}







export class RuntimeCollectiveDecision {



    private votes:
        AgentDecisionVote[] =
        [];







    /**
     * Submit agent vote
     */
    vote(

        agentId:string,

        decision:string,

        vote:
        DecisionVoteType,

        confidence:number,

        reason:string

    ):
    AgentDecisionVote {



        const item:
        AgentDecisionVote = {


            id:
                crypto.randomUUID(),


            agentId,


            decision,


            vote,


            confidence,


            reason,


            timestamp:
                Date.now()


        };



        this.votes.push(
            item
        );



        return item;

    }







    /**
     * Calculate consensus
     */
    decide(

        decision:string

    ):
    CollectiveDecisionResult {



        const related =
            this.votes.filter(

                item =>

                item.decision
                ===
                decision

            );



        const approved =
            related.filter(

                item =>
                item.vote
                ===
                "APPROVE"

            ).length;



        const rejected =
            related.filter(

                item =>
                item.vote
                ===
                "REJECT"

            ).length;



        const neutral =
            related.filter(

                item =>
                item.vote
                ===
                "NEUTRAL"

            ).length;



        const total =
            related.length;



        const score =

            total === 0

            ?

            0

            :

            related.reduce(

                (sum,item)=>

                sum +
                (
                    item.vote
                    ===
                    "APPROVE"

                    ?

                    item.confidence

                    :

                    item.vote
                    ===
                    "REJECT"

                    ?

                    -item.confidence

                    :

                    0

                ),

                0

            )
            /
            total;





        return {


            decision,


            score,


            consensus:
                score >= 0.5,


            totalVotes:
                total,


            approved,


            rejected,


            neutral,


            timestamp:
                Date.now()


        };


    }







    /**
     * Best collective decision
     */
    best():

    CollectiveDecisionResult | undefined {



        const decisions =
            [
                ...new Set(

                    this.votes.map(

                        vote =>
                        vote.decision

                    )

                )

            ];



        if(
            decisions.length === 0
        ){

            return undefined;

        }



        return decisions

            .map(

                decision =>

                this.decide(
                    decision
                )

            )

            .sort(

                (a,b)=>

                b.score
                -
                a.score

            )[0];


    }







    /**
     * Agent history
     */
    history():

    AgentDecisionVote[] {


        return [

            ...this.votes

        ];

    }







    /**
     * Statistics
     */
    status(){


        return {


            votes:
                this.votes.length,


            agents:

                new Set(

                    this.votes.map(

                        vote =>
                        vote.agentId

                    )

                ).size


        };


    }


}







export const runtimeCollectiveDecision =
    new RuntimeCollectiveDecision();