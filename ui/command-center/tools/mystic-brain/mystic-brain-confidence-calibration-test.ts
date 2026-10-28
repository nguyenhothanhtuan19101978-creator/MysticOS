import {
  ConfidenceCalibrationEngine
} from "../../src/core/intelligence/mystic-brain/reasoning/confidence/ConfidenceCalibrationEngine";


const engine =
  new ConfidenceCalibrationEngine();


const result =
  engine.calibrate(

    "RECURRING_BUILD_ERROR",

    5

  );


console.log(
  "🧠 Mystic Brain Confidence Calibration"
);


console.log(
  JSON.stringify(

    {

      source:
        result.source,


      type:
        "CONFIDENCE_CALIBRATION_TEST",


      pattern:
        result.pattern,


      confidence:
        result.confidence,


      reliability:
        result.reliability.score,


      authority:
        result.authority,


      status:
        result.confidence === "HIGH"
        &&
        result.authority === "REASONING_ONLY"

          ? "PASS"

          : "FAIL"

    },

    null,

    2

  )
);
