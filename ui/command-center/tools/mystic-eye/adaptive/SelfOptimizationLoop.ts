export interface SelfOptimizationLoop {

    source:
        "MYSTIC_EYE";

    type:
        "SELF_OPTIMIZATION_LOOP";

    optimization:
        {
            readonly previousInterval: number;
            readonly newInterval: number;
            readonly reason: string;
        };

    authority:
        "PERCEPTION_ONLY";

}