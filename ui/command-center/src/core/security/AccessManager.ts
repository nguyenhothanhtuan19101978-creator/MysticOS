export type AccessLevel =

  | "guest"
  | "user"
  | "admin"
  | "root";



export interface AccessRequest {

  actorId: string;

  resource: string;

  action: string;

}



class AccessManager {


  private levels: Record<string, AccessLevel> = {

    "FOUNDER-001": "root",

  };



  getAccessLevel(
    actorId: string
  ): AccessLevel {


    return (

      this.levels[actorId]
      ??
      "guest"

    );

  }



  canAccess(
    request: AccessRequest
  ): boolean {


    const level =
      this.getAccessLevel(
        request.actorId
      );



    if(level === "root"){

      return true;

    }



    if(level === "admin"){

      return request.action !== "delete";

    }



    if(level === "user"){

      return request.action === "read";

    }



    return false;

  }



  setAccessLevel(

    actorId: string,

    level: AccessLevel

  ){

    this.levels[actorId] = level;

  }


}



export const accessManager =
new AccessManager();