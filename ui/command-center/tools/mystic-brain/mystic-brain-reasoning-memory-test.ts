import {
  ReasoningMemoryService
} from "../../src/core/intelligence/mystic-brain/reasoning/memory/ReasoningMemoryService";


const memory =
  new ReasoningMemoryService();


memory.remember({

  source:
    "MYSTIC_BRAIN",

  type:
    "REASONING_MEMORY_RECORD",

  observation:
  {
    contextCount:
      2,

    state:
      "EVOLVING"
  },


  reasoning:
  {
    pattern:
      "OBSERVED_CHANGE_PATTERN"
  },


  authority:
    "REASONING_ONLY",


  timestamp:
    new Date().toISOString()

});


const history =
  memory.history();


console.log(
  "🧠 Mystic Brain Reasoning Memory"
);


console.log(
  JSON.stringify(
    {

      source:
        "MYSTIC_BRAIN",

      type:
        "REASONING_MEMORY_TEST",

      historyCount:
        history.length,

      latestPattern:
        history[0].reasoning.pattern,

      authority:
        history[0].authority,


      status:
        history.length === 1 &&
        history[0].authority ===
        "REASONING_ONLY"
          ? "PASS"
          : "FAIL"

    },
    null,
    2
  )
);
