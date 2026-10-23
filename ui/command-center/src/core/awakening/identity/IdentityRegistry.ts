import type {
  CharacterIdentity
} from "./CharacterIdentity";


class IdentityRegistry {


 private identities:
 Map<string,CharacterIdentity>
 =
 new Map();



 register(
  identity:CharacterIdentity
 ){

  this.identities.set(
   identity.id,
   identity
  );

 }



 get(
  id:string
 ){

  return this.identities.get(id);

 }



 getAll(){

  return Array.from(
   this.identities.values()
  );

 }

}


export const identityRegistry =
new IdentityRegistry();