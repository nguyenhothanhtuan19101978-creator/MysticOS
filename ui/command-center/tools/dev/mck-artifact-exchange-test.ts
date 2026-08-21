import {

 ArtifactExchangeProtocol

}

from "../../src/core/reality/collaboration-realm/exchange";





const exchange =

new ArtifactExchangeProtocol();






exchange.requestTransfer({

 id:

 "request-001",


 artifactId:

 "artifact-guardian-001",


 sender:

 "founder-001",


 receiver:

 "mystic-brain-001",


 purpose:

 "Architecture learning",


 createdAt:

 new Date()

 .toISOString()


});






exchange.approve(

 "request-001"

);





exchange.transfer(

 "request-001"

);





exchange.receive(

 "artifact-guardian-001",

 "mystic-brain-001"

);






console.log(

 JSON.stringify(

 exchange.snapshot(),

 null,

 2

 )

);