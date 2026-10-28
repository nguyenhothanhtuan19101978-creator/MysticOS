/**
 * Mystic Eye Improvement Proposal Test
 *
 * MXA-EYE-002.A.5
 */


import {
 ImprovementProposalGenerator
}
from "./proposals/ImprovementProposalGenerator";



const generator =

new ImprovementProposalGenerator();



const proposal =

generator.generate({

    source:
        "MYSTIC_EYE",


    type:
        "LEARNING_SIGNAL",


    signal:
        {

            category:
                "SYSTEM_HEALTH",

            signal:
                "RECURRING_LEARNING_AREA"

        }


});



console.log(
"📝 Mystic Eye Improvement Proposal"
);



console.log(

JSON.stringify(
proposal,
null,
2
)

);
