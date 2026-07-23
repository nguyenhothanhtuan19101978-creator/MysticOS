import {
 eventBus
} from "./EventBus";


import {
 memoryCore
} from "./MemoryCore";


import {
 identityCore
} from "./IdentityCore";


import {
 securityGuard
} from "./SecurityGuard";



class MysticKernel {


 status="OFFLINE";


 boot(){


  console.log(
   "🜂 MysticOS Kernel Booting..."
  );


  if(
   securityGuard.authenticate()
  ){

   this.status="ONLINE";


   memoryCore.remember({

    id:"boot-001",

    type:"system",

    content:
    "MysticOS Kernel initialized",

    timestamp:
    Date.now()

   });


   eventBus.emit(
    "kernel.ready"
   );


   console.log(
    "🟢 MysticOS Kernel ONLINE"
   );

  }


 }



 getStatus(){

  return {

   status:this.status,

   founder:
   identityCore.getIdentity()

  }

 }


}


export const mysticKernel =
 new MysticKernel();