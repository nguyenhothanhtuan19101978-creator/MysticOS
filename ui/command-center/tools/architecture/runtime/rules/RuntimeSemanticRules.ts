export type RuntimeDomain =

    | "kernel"
    | "registry"
    | "lifecycle"
    | "execution"
    | "memory"
    | "observation"
    | "intelligence"
    | "scene"
    | "adapter"
    | "provider"
    | "service"
    | "store"
    | "module"
    | "bridge"
    | "contract"
    | "registration"
    | "system"
    | "types"
    | "entry"
    | "unknown";





export interface RuntimeSemanticInput {

    name:string;

    path:string;

}





export interface RuntimeSemanticRule {

    domain:RuntimeDomain;

    priority:number;

    match(
        input:RuntimeSemanticInput
    ):boolean;

}





export class RuntimeSemanticRules {





static rules:RuntimeSemanticRule[] = [





{
domain:"memory",
priority:100,
match(i){

return i.path.includes("memory")
|| i.name.includes("memory")
|| i.name.includes("learning");

}
},






{
domain:"provider",
priority:100,
match(i){

return i.path.includes("providers");

}
},






{
domain:"adapter",
priority:100,
match(i){

return i.path.includes("adapters");

}
},






{
domain:"contract",
priority:100,
match(i){

return i.path.includes("contracts");

}
},







{
domain:"kernel",
priority:90,
match(i){

return i.name.includes("kernel");

}
},







{
domain:"registry",
priority:90,
match(i){

return i.name.includes("registry");

}
},







{
domain:"lifecycle",
priority:80,
match(i){

return i.name.includes("lifecycle")
|| i.name.includes("state")
|| i.name.includes("context")
|| i.name.includes("failure")
|| i.name.includes("healing")
|| i.name.includes("recovery")
|| i.name.includes("status");

}
},







{
domain:"execution",
priority:80,
match(i){

return i.name.includes("loop")
|| i.name.includes("scheduler")
|| i.name.includes("executor")
|| i.name.includes("tick");

}
},







{
domain:"intelligence",
priority:80,
match(i){

return i.name.includes("intelligence")
|| i.name.includes("decision")
|| i.name.includes("evolution")
|| i.name.includes("planning")
|| i.name.includes("planner")
|| i.name.includes("goal")
|| i.name.includes("autonomous")
|| i.name.includes("behavior")
|| i.name.includes("strategy")
|| i.name.includes("optimization");

}
},







{
domain:"scene",
priority:70,
match(i){

return i.name.includes("scene")
|| i.name.includes("spatial");

}
},







{
domain:"observation",
priority:80,
match(i){

return i.name.includes("event")
|| i.name.includes("observer")
|| i.name.includes("monitor")
|| i.name.includes("telemetry")
|| i.name.includes("diagnostic")
|| i.name.includes("feedback")
|| i.name.includes("detector")
|| i.name.includes("collector");

}
},







{
domain:"registration",
priority:60,
match(i){

return i.name.includes("register");

}
},







{
domain:"bridge",
priority:60,
match(i){

return i.name.includes("bridge");

}
},







{
domain:"store",
priority:60,
match(i){

return i.name.includes("store")
|| i.name.includes("buffer");

}
},







{
domain:"module",
priority:60,
match(i){

return i.name.includes("module")
|| i.name.includes("processor")
|| i.name.includes("entity");

}
},







{
domain:"service",
priority:50,
match(i){

return i.name.includes("service")
|| i.name.includes("manager");

}
},







{
domain:"system",
priority:50,
match(i){

return i.name.includes("system")
|| i.name.includes("descriptor")
|| i.name.includes("dependency");

}
},







{
domain:"types",
priority:40,
match(i){

return i.name.includes("type")
|| i.name.includes("contract")
|| i.name.includes("interface");

}
},







{
domain:"entry",
priority:30,
match(i){

return i.name === "index.ts"
|| i.name === "runtime.ts";

}
}





];









static resolve(

input:RuntimeSemanticInput

):RuntimeDomain {



const normalized:RuntimeSemanticInput = {


    name:
        input.name.toLowerCase(),


    path:
        input.path.toLowerCase()


};





const rule =

this.rules

.sort(

(a,b)=>

b.priority - a.priority

)

.find(

r => r.match(normalized)

);





return rule?.domain ?? "unknown";


}





}