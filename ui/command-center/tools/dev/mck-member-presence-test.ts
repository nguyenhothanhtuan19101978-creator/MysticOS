import {

 MemberPresenceRegistry

}

from "../../src/core/reality/collaboration-realm/presence";





const registry =

 new MemberPresenceRegistry();






registry.enter({

 memberId:

 "founder-001",


 name:

 "Founder",


 role:

 "FOUNDER",


 status:

 "ONLINE",


 currentActivity:

 "Architecture review",


 capabilities:[

   "APPROVE_ARTIFACT",

   "CREATE_REALM"

 ],


 joinedAt:

 new Date()

 .toISOString(),



 lastHeartbeat:

 new Date()

 .toISOString()

});






registry.enter({

 memberId:

 "mystic-eye-001",


 name:

 "Mystic Eye",


 role:

 "OBSERVER",


 status:

 "ONLINE",


 currentActivity:

 "Observing artifact",


 observingArtifact:

 "artifact-guardian-001",


 capabilities:[

   "OBSERVE",

   "DISCOVER"

 ],


 joinedAt:

 new Date()

 .toISOString(),



 lastHeartbeat:

 new Date()

 .toISOString()

});







registry.observeArtifact(

 "mystic-eye-001",

 "artifact-guardian-001"

);






console.log(

 JSON.stringify(

   registry.snapshot(),

   null,

   2

 )

);