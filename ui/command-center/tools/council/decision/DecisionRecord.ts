/**
 * MysticOS Founder Decision Record
 *
 * MXA-AUTO-002.B.3
 */


export class DecisionRecord {



    create(
        request: { id: string },
        decision:
            "APPROVED"
            |
            "REJECTED"
    ){


        return {


            decisionId:
                request.id,


            authority:
                "FOUNDER_ONLY",


            result:
                decision,


            timestamp:
                new Date()
                    .toISOString()


        };


    }


}
