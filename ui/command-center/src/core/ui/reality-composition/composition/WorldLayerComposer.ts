export class WorldLayerComposer {


compose(){


return [

{

world:
"LIVING_WORLD",

layers:[

"Presence",

"Atmosphere",

"Interaction"

]

},


{

world:
"CONSTITUTION_WORLD",

layers:[

"Rules",

"Governance",

"Identity"

]

},


{

world:
"MACHINE_WORLD",

layers:[

"Runtime",

"Automation",

"Services"

]

}

];


}


}
