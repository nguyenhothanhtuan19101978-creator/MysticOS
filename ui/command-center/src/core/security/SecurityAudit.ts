export type SecurityEventType =

  | "login"

  | "logout"

  | "access_granted"

  | "access_denied"

  | "permission_change"

  | "emergency_action";



export interface SecurityEvent {


  id: string;


  type: SecurityEventType;


  actorId: string;


  description: string;


  timestamp: number;


}



class SecurityAudit {


  private events:
    SecurityEvent[]
    =
    [];



  record(

    event:
      Omit<
        SecurityEvent,
        "id" | "timestamp"
      >

  ){


    const entry:
      SecurityEvent =
    {

      id:
        crypto.randomUUID(),

      timestamp:
        Date.now(),

      ...event,

    };



    this.events.push(

      entry

    );



    return entry;

  }



  getEvents(){

    return [

      ...this.events

    ];

  }



  getEventsByActor(

    actorId:string

  ){


    return this.events.filter(

      event =>

        event.actorId === actorId

    );

  }



  clear(){

    this.events = [];

  }


}



export const securityAudit =
new SecurityAudit();