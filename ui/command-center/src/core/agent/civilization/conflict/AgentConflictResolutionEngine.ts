import type {

    AgentConflictContract

} from "./AgentConflictContract";



export class AgentConflictResolutionEngine {



    private readonly conflicts:

        AgentConflictContract[] = [];



    detect(

        firstAgentId:

            string,


        secondAgentId:

            string,


        firstProposal:

            string,


        secondProposal:

            string,


        firstConfidence:

            number,


        secondConfidence:

            number

    ): AgentConflictContract {



        const conflict:

            AgentConflictContract = {


            conflictId:

                crypto.randomUUID(),



            firstAgentId,



            secondAgentId,



            firstProposal,



            secondProposal,



            firstConfidence,



            secondConfidence,



            status:

                "DETECTED",



            createdAt:

                Date.now()

        };



        this.conflicts.push(

            conflict

        );



        return conflict;

    }





    resolve(

        conflictId:

            string

    ):

        AgentConflictContract | undefined {



        const conflict =

            this.conflicts.find(

                item =>

                    item.conflictId === conflictId

            );



        if (!conflict) {

            return undefined;

        }



        if (

            conflict.firstConfidence

            >

            conflict.secondConfidence

        ) {


            conflict.decision =

                "FIRST_AGENT";



            conflict.reason =

                "First proposal has higher confidence";


        }

        else if (

            conflict.secondConfidence

            >

            conflict.firstConfidence

        ) {


            conflict.decision =

                "SECOND_AGENT";



            conflict.reason =

                "Second proposal has higher confidence";


        }

        else {


            conflict.decision =

                "REVIEW";



            conflict.status =

                "ESCALATED";



            conflict.reason =

                "Equal confidence requires governance review";



            return conflict;

        }



        conflict.status =

            "RESOLVED";



        conflict.resolvedAt =

            Date.now();



        return conflict;

    }



    history():

        AgentConflictContract[] {



        return [

            ...this.conflicts

        ];

    }

}