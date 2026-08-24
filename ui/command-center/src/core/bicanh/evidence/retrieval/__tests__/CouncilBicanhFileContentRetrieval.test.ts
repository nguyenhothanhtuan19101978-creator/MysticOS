import {
  describe,
  expect,
  it,
} from "vitest";

import {
  queryBus,
} from "../../../../communication";
import {
  bootCommunication,
} from "../../../../kernel/boot/bootCommunication";

describe(
"MCK-BI-CANH-EVIDENCE-RETRIEVAL-008 Council File Content Retrieval",
()=>{

it(
"Council can retrieve src/App.tsx through Bì Cảnh",
async()=>{

await bootCommunication();


const evidence =
queryBus.execute<any>({
 name:
 "GET_FILE_CONTENT",

 payload:{
   requester:
   "COUNCIL",

   path:
   "src/App.tsx",
 }
});


expect(evidence)
.toBeDefined();


expect(evidence?.available)
.toBe(true);


expect(evidence?.path)
.toBe(
"src/App.tsx"
);


expect(evidence?.content)
.toContain(
""
);


});

});