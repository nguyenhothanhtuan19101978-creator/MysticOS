export class MysticOSRealityRuntimeRegistry {


private modules =
new Map<string,unknown>();



register(
name:string,
runtime:unknown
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
