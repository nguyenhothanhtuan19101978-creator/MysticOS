import {
  PerceptionGovernanceMemoryStore
} from "../../src/core/founder/perception/governance/memory/PerceptionGovernanceMemoryStore";


const memory =
  new PerceptionGovernanceMemoryStore();


memory.save({

  source:
    "MYSTIC_EYE",

  type:
    "PERCEPTION_GOVERNANCE_MEMORY_RECORD",

  policyState:
    "ACTIVE",

  lastDecision:
    "GRANTED",

  authority:
    "GOVERNANCE_MEMORY_ONLY",

  timestamp:
    new Date().toISOString()

});


const latest =
  memory.getLatest();


console.log(
  "👁️ Mystic Eye Perception Governance Memory"
);


console.log(
  JSON.stringify(
    {

      source:
        "MYSTIC_EYE",

      type:
        "GOVERNANCE_MEMORY_TEST",

      historyCount:
        memory.getHistory().length,

      latestState:
        latest?.policyState,

      latestDecision:
        latest?.lastDecision,

      authority:
        latest?.authority,


      status:
        latest &&
        latest.authority ===
        "GOVERNANCE_MEMORY_ONLY"
          ? "PASS"
          : "FAIL"

    },
    null,
    2
  )
);
