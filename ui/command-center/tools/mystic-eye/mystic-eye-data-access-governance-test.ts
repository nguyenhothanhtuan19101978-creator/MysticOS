import {
  MysticEyeDataAccessGateway
} from "../../src/core/founder/perception/governance/MysticEyeDataAccessGateway";


const gateway =
  new MysticEyeDataAccessGateway();


const grant =
  gateway.authorize({

    source:"MYSTIC_EYE",

    type:"OBSERVATION_ACCESS_REQUEST",

    payload:{
      contextAvailable:true
    },

    timestamp:
      new Date().toISOString(),

    authority:
      "PERCEPTION_ONLY"

  });


console.log(
  "👁️ Mystic Eye Data Access Governance"
);


console.log(
  JSON.stringify(
    {

      source:"MYSTIC_EYE",

      type:"DATA_ACCESS_GOVERNANCE_TEST",

      grant,


      status:
        grant.authority ===
        "CONTROLLED_OBSERVATION_ACCESS"
          ? "PASS"
          : "FAIL"

    },
    null,
    2
  )
);
