export interface FounderSession {

  id: string;

  actorId: string;

  createdAt: number;

  lastActiveAt: number;

  status:
    | "active"
    | "expired"
    | "revoked";

}



class SessionManager {


  private sessions:
    Map<string, FounderSession>
    =
    new Map();



  createSession(
    actorId: string
  ): FounderSession {


    const now =
      Date.now();



    const session: FounderSession = {

      id:
        crypto.randomUUID(),

      actorId,

      createdAt:
        now,

      lastActiveAt:
        now,

      status:
        "active",

    };



    this.sessions.set(

      session.id,

      session

    );



    return session;

  }



  getSession(

    sessionId: string

  ):


  FounderSession | undefined {


    return this.sessions.get(

      sessionId

    );

  }



  touchSession(

    sessionId: string

  ){


    const session =
      this.sessions.get(
        sessionId
      );



    if(!session){

      return;

    }



    session.lastActiveAt =
      Date.now();


  }



  revokeSession(

    sessionId: string

  ){


    const session =
      this.sessions.get(
        sessionId
      );



    if(session){

      session.status =
        "revoked";

    }

  }



  listSessions(){

    return Array.from(

      this.sessions.values()

    );

  }


}



export const sessionManager =
new SessionManager();