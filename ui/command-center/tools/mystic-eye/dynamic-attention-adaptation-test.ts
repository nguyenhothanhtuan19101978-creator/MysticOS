import { DynamicAttentionController } from "../../src/core/founder/perception/attention/DynamicAttentionController";

const controller = new DynamicAttentionController();

const result = controller.adapt(
  {
    level:"MEDIUM",
    intensity:0.5,
    timestamp:new Date().toISOString()
  },
  0.9
);

console.log("👁️ Mystic Eye Dynamic Attention Adaptation");

console.log(
  JSON.stringify(
    {
      source:"MYSTIC_EYE",
      type:"DYNAMIC_ATTENTION_ADAPTATION",
      adaptation:result,
      status:
        result.authority === "PERCEPTION_ONLY"
          ? "PASS"
          : "FAIL"
    },
    null,
    2
  )
);
