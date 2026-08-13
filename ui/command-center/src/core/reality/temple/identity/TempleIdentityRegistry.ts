
import type {
TempleIdentity
}
from "./TempleIdentity";


export class TempleIdentityRegistry {


private identities:
TempleIdentity[];



constructor(){

this.identities=[];

}



register(
identity:TempleIdentity
){

this.identities.push(
identity
);

}



list(){

return this.identities;

}


}

