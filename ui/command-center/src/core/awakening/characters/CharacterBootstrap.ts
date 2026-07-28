import {
  identityRegistry
} from "../identity/IdentityRegistry";


import {
  MysticCharacter
} from "./MysticCharacter";


import {
  GuardianCharacter
} from "./GuardianCharacter";


import {
  CouncilCharacter
} from "./CouncilCharacter";


import {
  ThanhLongDuongCharacter
} from "./ThanhLongDuongCharacter";


import {
  ThanhPhungDuongCharacter
} from "./ThanhPhungDuongCharacter";


export function awakenCharacters(){

  identityRegistry.register(
    MysticCharacter
  );


  identityRegistry.register(
    GuardianCharacter
  );


  identityRegistry.register(
    CouncilCharacter
  );


  identityRegistry.register(
    ThanhLongDuongCharacter
  );


  identityRegistry.register(
    ThanhPhungDuongCharacter
  );

}