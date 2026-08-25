import {
  describe,
  expect,
  it,
} from "vitest";


import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";


import {
  CouncilBicanhEvidenceRetrievalInvocation,
} from "../CouncilBicanhEvidenceRetrievalInvocation";


describe(
"MCK-BI-CANH-EVIDENCE-RETRIEVAL-001.3 Council Live Retrieval",
()=>{


it(
"Council retrieves file evidence through BÃ­ Cảnh",
async()=>{


await bootCommunication();


const invocation =
 new CouncilBicanhEvidenceRetrievalInvocation();


const response =
 invocation.invoke({

   requester:
    "COUNCIL",

   resource:
    "src/App.tsx",

 });



expect(response)
 .not
 .toBeNull();


expect(
 response?.source,
)
.toBe(
 "BICANH",
);


expect(
 response?.capability,
)
.toBe(
 "GET_FILE_EVIDENCE",
);


expect(
 response?.available,
)
.toBe(true);


expect(
 response?.evidence?.kind,
)
.toBe(
 "FILE_CONTENT",
);


expect(
 response?.evidence?.content,
)
.toContain(
 "Mystic",
);


});


});