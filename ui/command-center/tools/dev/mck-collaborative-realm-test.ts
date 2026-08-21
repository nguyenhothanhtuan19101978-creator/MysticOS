import {

 CollaborativeRealm

}
from "../../src/core/reality/collaboration-realm";



const realm =
 new CollaborativeRealm();



realm.join({

 id:
 "founder-001",

 name:
 "Founder",

 role:
 "FOUNDER",

 joinedAt:
 new Date()
 .toISOString()

});




realm.depositArtifact({

 id:
 "artifact-001",

 name:
 "Guardian Evidence",

 path:
 "evidence/MCK-ARCHITECTURE-GUARDIAN-002-discovery.json",

 owner:
 "founder-001",

 type:
 "EVIDENCE",

 purpose:
 "Architecture review",

 createdAt:
 new Date()
 .toISOString()

});




console.log(

 JSON.stringify(

    realm.snapshot(),

    null,

    2

 )

);