import {
  MysticEyeAccessPolicyEngine
} from "../../src/core/founder/perception/governance/policy/MysticEyeAccessPolicyEngine";


const engine =
  new MysticEyeAccessPolicyEngine({

    source:
      "MYSTIC_EYE",

    allowedTarget:
      "MYSTIC_BRAIN",

    allowedAuthority:
      "PERCEPTION_ONLY"

  });


const result =
  engine.evaluate({

    source:
      "MYSTIC_EYE",

    target:
      "MYSTIC_BRAIN",

    authority:
      "PERCEPTION_ONLY"

  });


console.log(
  "🛡️ Mystic Eye Access Policy Engine"
);


console.log(
  JSON.stringify(
    {

      source:
        "MYSTIC_EYE",

      type:
        "ACCESS_POLICY_TEST",

      result,

      status:
        result.result === "GRANTED"
          ? "PASS"
          : "FAIL"

    },
    null,
    2
  )
);
