
import type {
TempleUniversalLaw
}
from "./TempleUniversalLaw";


export class TempleLawRegistry {


private laws:
TempleUniversalLaw[];



constructor(){

this.laws=[];

}



register(
law:TempleUniversalLaw
){

this.laws.push(
law
);

}



list(){

return this.laws;

}


}

