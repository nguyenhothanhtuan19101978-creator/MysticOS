export class UISurfaceScanner {


scan(surface:string){


return {

surface,

detected:true,

sourceFiles:[

`src/ui/${surface}`

],


notes:[

"Surface reference collected"

]


};


}


}
