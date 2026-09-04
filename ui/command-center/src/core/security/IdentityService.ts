export interface FounderIdentity {

  id: string;

  name: string;

  role: string;

  level: string;

  status: "active" | "inactive";

}



class IdentityService {


  private identity: FounderIdentity = {

    id: "FOUNDER-001",

    name: "Nguyễn Hồ Thanh Tuấn",

    role: "System Founder",

    level: "Root",

    status: "active",

  };



  getIdentity(): FounderIdentity {

    return this.identity;

  }



  updateIdentity(

    data: Partial<FounderIdentity>

  ){

    this.identity = {

      ...this.identity,

      ...data,

    };

  }


}



export const identityService =
new IdentityService();