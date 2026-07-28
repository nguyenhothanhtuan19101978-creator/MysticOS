import type {
  Identity
} from "./Identity";


import {
  IdentityCapability
} from "./IdentityCapability";


export interface CharacterIdentity
extends Identity {


  role:string;


  capabilities:
  IdentityCapability[];


  limitations:
  string[];


  connectedModules:
  string[];

}