/**
 * MCK-TEMPLE-EYE-002-A
 *
 * Mystic Eye Observation Bus Connector
 *
 * Responsibility:
 *
 * - Receive Eye observations
 * - Normalize observation events
 * - Publish to Reality Observation Bus
 *
 * No decision.
 * No intelligence.
 * No mutation.
 */


import type {
  MysticEyeObservationEvent,
  MysticEyeObservationPayload,
  MysticEyeObservationType,
} from "./MysticEyeObservationBusContract";



export interface RealityObservationBus {

  publish(
    event:
      MysticEyeObservationEvent,
  ):
    void;

}



export class MysticEyeObservationBusConnector {


  private readonly bus:
    RealityObservationBus;



  constructor(
    bus:
      RealityObservationBus,
  ){

    this.bus =
      bus;

  }



  observe(

    type:
      MysticEyeObservationType,

    payload:
      MysticEyeObservationPayload,

  ):
    MysticEyeObservationEvent {


    const event:
      MysticEyeObservationEvent =
    {

      id:
        crypto.randomUUID(),


      version:
        "1.0",


      source:
        "MYSTIC_EYE",


      type,


      timestamp:
        Date.now(),


      payload,

    };


    this.bus.publish(
      event,
    );


    return event;

  }


}