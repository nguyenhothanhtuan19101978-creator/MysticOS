/**
 *
 * MCK-TEMPLE-REALITY-008.4
 *
 * Artifact Exchange Protocol
 *
 */


import {

 ArtifactExchangeRequest

}

from "./ArtifactExchangeRequest";



import {

 ArtifactTransferEvent

}

from "./ArtifactTransferEvent";



import {

 ArtifactReceipt

}

from "./ArtifactReceipt";






export class ArtifactExchangeProtocol {



 private requests:

 ArtifactExchangeRequest[] = [];



 private events:

 ArtifactTransferEvent[] = [];



 private receipts:

 ArtifactReceipt[] = [];






 requestTransfer(

    request:

    ArtifactExchangeRequest

 ){


    this.requests.push(

      request

    );



    this.events.push({

      id:

      this.createId("event"),


      type:

      "REQUESTED",


      artifactId:

      request.artifactId,


      actor:

      request.sender,


      timestamp:

      new Date()

      .toISOString()

    });


 }







 approve(

    requestId:string

 ){



    const request =

      this.requests.find(

        item =>

        item.id === requestId

      );





    if(!request){

      throw new Error(

        "Exchange request not found"

      );

    }






    this.events.push({

      id:

      this.createId("event"),


      type:

      "APPROVED",


      artifactId:

      request.artifactId,


      actor:

      request.receiver,


      timestamp:

      new Date()

      .toISOString()

    });



 }







 transfer(

    requestId:string

 ){



    const request =

      this.requests.find(

        item =>

        item.id === requestId

      );





    if(!request){

      throw new Error(

        "Exchange request not found"

      );

    }






    this.events.push({

      id:

      this.createId("event"),


      type:

      "TRANSFERRED",


      artifactId:

      request.artifactId,


      actor:

      request.sender,


      timestamp:

      new Date()

      .toISOString()

    });






 }







 receive(

    artifactId:string,


    receiver:string

 ){



    const receipt:

    ArtifactReceipt = {


      artifactId,


      receiver,


      receivedAt:

      new Date()

      .toISOString(),


      verified:true


    };





    this.receipts.push(

      receipt

    );






    this.events.push({

      id:

      this.createId("event"),


      type:

      "RECEIVED",


      artifactId,


      actor:

      receiver,


      timestamp:

      new Date()

      .toISOString()

    });





    return receipt;


 }







 snapshot(){


    return {


      requests:

      this.requests,


      events:

      this.events,


      receipts:

      this.receipts,


      generatedAt:

      new Date()

      .toISOString()


    };


 }







 private createId(

    prefix:string

 ){


    return (

      prefix +

      "-" +

      Date.now() +

      "-" +

      Math.random()

      .toString(36)

      .substring(2,8)

    );


 }


}