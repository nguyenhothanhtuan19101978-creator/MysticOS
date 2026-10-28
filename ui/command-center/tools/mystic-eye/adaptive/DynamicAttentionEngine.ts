import {
    DynamicAttentionAdaptation
}
from "./DynamicAttentionAdaptation";


type PriorityMap =
    Record<string, string>;


type AttentionMap =
    Record<string, {
        readonly interval: number;
    }>;


export class DynamicAttentionEngine {


    adapt(
        priority: PriorityMap
    ): DynamicAttentionAdaptation {


        const attention:
            AttentionMap =
            {};


        Object.keys(priority)
            .forEach(
                domain =>
                {


                    attention[domain] =
                        priority[domain] === "HIGH"
                            ?
                            {
                                interval: 1000
                            }
                            :
                            {
                                interval: 5000
                            };


                }

            );


        const result:
            DynamicAttentionAdaptation = {


            source:
                "MYSTIC_EYE",


            type:
                "DYNAMIC_ATTENTION_ADAPTATION",


            attention,


            authority:
                "PERCEPTION_ONLY"


        };


        return result;


    }


}