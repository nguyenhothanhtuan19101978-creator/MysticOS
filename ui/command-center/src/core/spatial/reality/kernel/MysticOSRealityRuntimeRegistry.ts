export class MysticOSRealityRuntimeRegistry {


private modules =
new Map<string,any>();



register(
name:string,
runtime:any
){

this.modules.set(
name,
runtime
);

}



resolve(
name:string
){

return this.modules.get(
name
);

}



}
