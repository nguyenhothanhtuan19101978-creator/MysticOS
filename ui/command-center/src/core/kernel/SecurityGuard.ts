class SecurityGuard {


 status="ACTIVE";


 authenticate(){

  return true;

 }


}


export const securityGuard =
 new SecurityGuard();