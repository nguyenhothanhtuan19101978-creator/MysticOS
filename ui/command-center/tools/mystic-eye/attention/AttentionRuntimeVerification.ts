import {
    MysticEyeAttentionEngine
}
from "../../../src/core/founder/perception/attention/MysticEyeAttentionEngine";


import type {
    MysticEyeSignal
}
from "../../../src/core/founder/perception/MysticEyeObservationGateway";



console.log(
    "👁 Mystic Eye Attention Verification Starting"
);



const engine =
    new MysticEyeAttentionEngine();



const signals:MysticEyeSignal[] = [


    {
        source:
            "VERIFICATION_SYSTEM",

        type:
            "SYSTEM",

        message:
            "System initialized"
    },



    {
        source:
            "VERIFICATION_RUNTIME",

        type:
            "RUNTIME",

        message:
            "Runtime loop active"
    },



    {
        source:
            "VERIFICATION_INTELLIGENCE",

        type:
            "INTELLIGENCE",

        message:
            "Intelligence process evolving"
    },



    {
        source:
            "VERIFICATION_SECURITY",

        type:
            "SECURITY",

        message:
            "Security event detected"
    }


];




const results =
    signals.map(

        signal =>
            engine.evaluate(
                signal
            )

    );




console.log(
    "👁 Attention Results:"
);



console.log(

    JSON.stringify(
        {
            source:
                "MYSTIC_EYE",

            type:
                "ATTENTION_SCORE",

            results,

            authority:
                "PERCEPTION_ONLY"

        },

        null,

        2

    )

);




console.log(
    "✅ Mystic Eye Attention Verification COMPLETE"
);
