import {
  AwarenessContinuityBridge
} from "../../src/core/founder/perception/bridge/AwarenessContinuityBridge";


const bridge =
  new AwarenessContinuityBridge();


const packet =
  bridge.createPacket([
    {
      state:"CHANGING"
    },
    {
      state:"EVOLVING"
    }
  ]);


console.log(
  "👁️ Mystic Eye Awareness Continuity Bridge"
);


console.log(
  JSON.stringify(
    {
      source:"MYSTIC_EYE",
      type:"AWARENESS_CONTINUITY_BRIDGE",
      packet,
      status:
        packet.authority === "PERCEPTION_ONLY"
          ? "PASS"
          : "FAIL"
    },
    null,
    2
  )
);
