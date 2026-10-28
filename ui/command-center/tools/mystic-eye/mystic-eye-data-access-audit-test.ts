import {
  DataAccessAuditStore
} from "../../src/core/founder/perception/governance/audit/DataAccessAuditStore";


const audit =
  new DataAccessAuditStore();


audit.append({

  source:
    "MYSTIC_EYE_GATEWAY",

  type:
    "DATA_ACCESS_AUDIT_RECORD",

  requestSource:
    "MYSTIC_EYE",

  target:
    "MYSTIC_BRAIN",

  result:
    "GRANTED",

  authority:
    "CONTROLLED_OBSERVATION_ACCESS",

  timestamp:
    new Date().toISOString()

});


const records =
  audit.getRecords();


console.log(
  "🛡️ Mystic Eye Data Access Audit Trail"
);


console.log(
  JSON.stringify(
    {

      source:
        "MYSTIC_EYE",

      type:
        "DATA_ACCESS_AUDIT_TEST",

      recordCount:
        records.length,

      latestResult:
        records[0].result,

      authority:
        records[0].authority,


      status:
        records.length === 1 &&
        records[0].result === "GRANTED"
          ? "PASS"
          : "FAIL"

    },
    null,
    2
  )
);
