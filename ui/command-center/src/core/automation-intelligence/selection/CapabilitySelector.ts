import type {

    CapabilityDefinition

}

from "../capability/CapabilityDefinition";


import type {

    CapabilityScore

}

from "./CapabilityScore";





export class CapabilitySelector {



    evaluate(

        capabilities:CapabilityDefinition[]

    ):

    CapabilityScore[] {



        return capabilities.map(

            capability => ({


                capabilityId:

                    capability.id,



                score:

                    capability.confidence,



                reason:

                    "Selected by capability confidence score",



                timestamp:

                    Date.now()



            })

        );



    }





    selectBest(

        capabilities:CapabilityDefinition[]

    ):

    CapabilityDefinition | undefined {



        const scored =

            this.evaluate(capabilities);



        const best =

            scored.sort(

                (a,b)=>

                    b.score-a.score

            )[0];





        return capabilities.find(

            capability =>

                capability.id === best?.capabilityId

        );



    }



}





export const capabilitySelector =

    new CapabilitySelector();

