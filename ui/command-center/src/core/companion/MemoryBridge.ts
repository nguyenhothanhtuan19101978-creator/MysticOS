import {
 memoryService
}
from "../ai/memory";



export class MemoryBridge {



 remember(
  value:string
 ){


  return memoryService.remember({

    id:
    `conversation-${Date.now()}`,


    agentId:
    "companion",


    category:
    "experience",


    source:
    "agent",


    content:
    value,


    importance:
    0.5,


    confidence:
    0.8,


    createdAt:
    Date.now(),


    updatedAt:
    Date.now()


  });


 }



 recall(
  keyword:string
 ){


  return memoryService
    .recall(
      "companion"
    )
    .filter(

      memory =>

        String(
          memory.content
        )
        .toLowerCase()
        .includes(
          keyword.toLowerCase()
        )

    );


 }



}