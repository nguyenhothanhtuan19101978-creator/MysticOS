import {
  PerceptionMemoryStore
} from "../../src/core/founder/perception/memory/PerceptionMemoryStore";


const store =
  new PerceptionMemoryStore();


store.save({
  source:"MYSTIC_EYE",
  type:"PERCEPTION_MEMORY_RECORD",
  contextId:"CTX-001",
  state:"CHANGING",
  timestamp:new Date().toISOString(),
  authority:"PERCEPTION_ONLY"
});


store.save({
  source:"MYSTIC_EYE",
  type:"PERCEPTION_MEMORY_RECORD",
  contextId:"CTX-002",
  state:"EVOLVING",
  timestamp:new Date().toISOString(),
  authority:"PERCEPTION_ONLY"
});


const history =
  store.getHistory();


console.log(
  "👁️ Mystic Eye Perception Memory Continuity"
);


console.log(
  JSON.stringify(
    {
      source:"MYSTIC_EYE",
      type:"PERCEPTION_MEMORY_CONTINUITY",
      historyCount:
        history.length,
      latestState:
        history[history.length - 1].state,
      authority:
        history[0].authority,
      status:
        history.length === 2 &&
        history[0].authority === "PERCEPTION_ONLY"
          ? "PASS"
          : "FAIL"
    },
    null,
    2
  )
);
