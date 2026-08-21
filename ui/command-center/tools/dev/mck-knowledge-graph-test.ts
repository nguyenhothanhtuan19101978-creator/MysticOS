import {

 CollaborationKnowledgeGraph

}

from "../../src/core/reality/collaboration-realm/knowledge-graph";





const graph =

new CollaborationKnowledgeGraph();





graph.addNode({

 id:

 "founder-001",


 type:

 "MEMBER",


 label:

 "Founder",


 metadata:{

   role:"FOUNDER"

 },


 createdAt:

 new Date()

 .toISOString()

});






graph.addNode({

 id:

 "artifact-guardian-001",


 type:

 "ARTIFACT",


 label:

 "Architecture Guardian Evidence",


 metadata:{

   source:"Guardian"

 },


 createdAt:

 new Date()

 .toISOString()

});







graph.addNode({

 id:

 "memory-guardian-001",


 type:

 "MEMORY",


 label:

 "Architecture Discovery Knowledge",


 metadata:{},


 createdAt:

 new Date()

 .toISOString()

});







graph.connect({

 id:

 "relation-001",


 from:

 "founder-001",


 to:

 "artifact-guardian-001",


 type:

 "CREATED",


 createdAt:

 new Date()

 .toISOString()

});






graph.connect({

 id:

 "relation-002",


 from:

 "artifact-guardian-001",


 to:

 "memory-guardian-001",


 type:

 "GENERATED",


 createdAt:

 new Date()

 .toISOString()

});






console.log(

JSON.stringify(

 graph.snapshot(),

null,

2

)

);