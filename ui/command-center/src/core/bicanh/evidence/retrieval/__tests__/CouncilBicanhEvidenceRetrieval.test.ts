import {
  describe,
  expect,
  it,
} from "vitest";


import {
  CouncilBicanhEvidenceRetrievalService,
} from "../CouncilBicanhEvidenceRetrievalService";


describe(
"MCK-BI-CANH-EVIDENCE-RETRIEVAL-001.2",
()=>{


it(
"can retrieve MysticOS source evidence",
()=>{


const service =
 new CouncilBicanhEvidenceRetrievalService();


const result =
 service.retrieve({

   requester:
    "COUNCIL",

   resource:
    "src/App.tsx",

 });


expect(
 result.source,
).toBe(
 "BICANH",
);


expect(
 result.capability,
).toBe(
 "GET_FILE_EVIDENCE",
);


expect(
 result.available,
).toBe(true);


expect(
 result.evidence?.content,
).toBeTruthy();


});


});