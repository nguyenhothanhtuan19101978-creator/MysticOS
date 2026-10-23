
export type TempleMutation =

"AMPLIFY_LIGHT"
|
"CHANGE_ATMOSPHERE"
|
"CREATE_MEMORY_POINT"
|
"NO_ACTION";



export class TempleRealityMutation {


execute(
mutation:TempleMutation
){

console.log(
"[TEMPLE MUTATION]",
mutation
);


}


}

