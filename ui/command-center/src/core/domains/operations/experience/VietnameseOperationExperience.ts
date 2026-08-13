import {
 OperationLabelResolver
} from "./OperationLabelResolver";


export class VietnameseOperationExperience {


private resolver:
OperationLabelResolver;


constructor(){

this.resolver =
new OperationLabelResolver();

}



label(
key:string
){

return this.resolver.resolve(key);

}


}
