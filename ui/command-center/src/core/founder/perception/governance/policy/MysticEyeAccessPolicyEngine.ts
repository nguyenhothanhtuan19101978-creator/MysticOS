import type {
  ObservationAccessPolicy
} from "./ObservationAccessPolicy";


export interface PolicyEvaluationInput {

  source:
    "MYSTIC_EYE";


  target:
    "MYSTIC_BRAIN";


  authority:
    "PERCEPTION_ONLY";

}


export interface PolicyEvaluationResult {

  result:
    "GRANTED"
    | "DENIED";


  reason:
    string;


  authority:
    "ACCESS_POLICY_ONLY";

}


export class MysticEyeAccessPolicyEngine {


  private policy:
    ObservationAccessPolicy;


  constructor(
    policy: ObservationAccessPolicy
  ){

    this.policy =
      policy;

  }


  evaluate(
    input: PolicyEvaluationInput
  ): PolicyEvaluationResult {


    if (
      input.source === this.policy.source &&
      input.target === this.policy.allowedTarget &&
      input.authority === this.policy.allowedAuthority
    ){

      return {

        result:
          "GRANTED",

        reason:
          "POLICY_MATCH",

        authority:
          "ACCESS_POLICY_ONLY"

      };

    }


    return {

      result:
        "DENIED",

      reason:
        "POLICY_VIOLATION",

      authority:
        "ACCESS_POLICY_ONLY"

    };

  }

}
