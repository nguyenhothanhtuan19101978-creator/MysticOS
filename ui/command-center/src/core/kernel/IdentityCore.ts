export interface Founder {

 name:string;

 mode:
 "observer"
 |
 "commander";

}


class IdentityCore {


 founder:Founder={

  name:"Founder",

  mode:"commander"

 };


 getIdentity(){

  return this.founder;

 }


}


export const identityCore =
 new IdentityCore();