import { describe, expect, it } from "vitest";

import { EvidenceResponseRouter }
from "./EvidenceResponseRouter.js";


describe(
"EvidenceResponseRouting",
() => {

 it(
 "routes evidence back to requester",
 () => {

 const router =
   new EvidenceResponseRouter();


 const response =
   router.route(
    "REQ-001",
    "COUNCIL_MEMBER_A",
    {
      visibleText:
        "MysticOS Reality",
    },
   );


 expect(response.kind)
   .toBe("EVIDENCE_RESPONSE");


 expect(response.requester)
   .toBe("COUNCIL_MEMBER_A");


 expect(response.requestId)
   .toBe("REQ-001");

 });

});