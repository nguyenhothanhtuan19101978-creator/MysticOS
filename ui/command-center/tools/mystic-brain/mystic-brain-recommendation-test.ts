import {
  RecommendationEngine
} from "../../src/core/intelligence/mystic-brain/reasoning/recommendation/RecommendationEngine";


const engine =
  new RecommendationEngine();


const result =
  engine.generate(

    "RECURRING_BUILD_ERROR",

    "PATTERN_EVOLUTION_DETECTED",

    0.9

  );


console.log(
  "🧠 Mystic Brain Recommendation Engine"
);


console.log(
  JSON.stringify(

    {

      source:
        result.source,


      type:
        "RECOMMENDATION_TEST",


      recommendation:
        result.recommendation,


      confidence:
        result.reason.confidence,


      authority:
        result.authority,


      status:

        result.authority ===
        "RECOMMENDATION_ONLY"

          ? "PASS"

          : "FAIL"

    },

    null,

    2

  )
);
