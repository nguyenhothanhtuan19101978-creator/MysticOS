import {
MemoryValidator
} from "./MemoryValidator";


import {
WisdomFilter
} from "./WisdomFilter";


export class GovernanceRuntime {


private validator =
new MemoryValidator();


private wisdom =
new WisdomFilter();



evaluate(
 memory: Parameters<MemoryValidator["validate"]>[0] &
   Parameters<WisdomFilter["filter"]>[0]
){

const valid =
this.validator.validate(
memory
);


if(!valid){

return {

status:"rejected"

};

}


return {

status:"approved",

wisdom:
this.wisdom.filter(
memory
)

};


}


}
