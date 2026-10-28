import {
  AwarenessContextAggregator
} from "../../src/core/founder/perception/context/AwarenessContextAggregator";


const aggregator =
  new AwarenessContextAggregator();


const context =
  aggregator.aggregate([
    {
      statusTrend:"CHANGING"
    },
    {
      temporalTrend:"EVOLVING"
    }
  ]);


console.log(
  "👁️ Mystic Eye Awareness Context Aggregation"
);


console.log(
  JSON.stringify(
    {
      source:"MYSTIC_EYE",
      type:"AWARENESS_CONTEXT_AGGREGATION",
      context,
      status:
        context.authority === "PERCEPTION_ONLY"
          ? "PASS"
          : "FAIL"
    },
    null,
    2
  )
);
