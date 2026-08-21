import {
 FileTransferRequest
}
from "./FileTransferProtocol";


import {
 SharedFileRegistry
}
from "../registry/SharedFileRegistry";



export class MemberBridge {


 private registry:
  SharedFileRegistry;



 constructor(){

   this.registry =
    new SharedFileRegistry();

 }



 sendFile(

   request:
   FileTransferRequest

 ){


   this.registry.register({

     id:
      Date.now()
      .toString(),


     owner:
      request.from,


     path:
      request.filePath,


     sharedWith:[

       request.to

     ],


     createdAt:
      new Date()
      .toISOString()

   });



   return {

     accepted:true,

     message:
      `
      File transferred:

      ${request.filePath}

      From:
      ${request.from}

      To:
      ${request.to}
      `

   };


 }



}