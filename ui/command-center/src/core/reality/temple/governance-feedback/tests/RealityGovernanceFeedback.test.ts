import {
    RealityGovernanceFeedbackAdapter
} from "../RealityGovernanceFeedbackAdapter";


export function RealityGovernanceFeedbackTest(){


    const adapter =
        new RealityGovernanceFeedbackAdapter();


    const result =
        adapter.adapt({

            active:true,

            response:{

                responseMode:"adaptive",

                evolutionState:"adaptive",

                responseIntensity:80,

                responseAllowed:true,

                governanceStatus:"eligible"

            }

        });


    return (

        result.responseStatus === "executed" &&
        result.evolutionImpact === 80

    );

}
