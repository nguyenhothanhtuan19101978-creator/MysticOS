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
priority:70,
match(i){
return i.name.includes("lifecycle")
|| i.name.includes("state")
|| i.name.includes("context");
}
},


{
domain:"execution",
priority:70,
match(i){
return i.name.includes("loop")
|| i.name.includes("controller")
|| i.name.includes("scheduler")
|| i.name.includes("executor");
}
},


{
domain:"intelligence",
priority:70,
match(i){
return i.name.includes("intelligence")
|| i.name.includes("decision")
|| i.name.includes("evolution")
|| i.name.includes("planning")
|| i.name.includes("optimization")
|| i.name.includes("analysis");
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
priority:70,
match(i){
return i.name.includes("event")
|| i.name.includes("observer")
|| i.name.includes("monitor")
|| i.name.includes("telemetry")
|| i.name.includes("diagnostic");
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
domain:"service",
priority:50,
match(i){
return i.name.includes("service");
}
},


{
domain:"bridge",
priority:50,
match(i){
return i.name.includes("bridge");
}
},


{
domain:"store",
priority:50,
match(i){
return i.name.includes("store");
}
},


{
domain:"module",
priority:50,
match(i){
return i.name.includes("module");
}
},


{
domain:"system",
priority:40,
match(i){
return i.name.includes("system");
}
},


{
domain:"types",
priority:40,
match(i){
return i.name.includes("type")
|| i.name.includes("contract");
}
}


];




static resolve(
input:RuntimeSemanticInput
):RuntimeDomain {


const rule =
this.rules
.sort(
(a,b)=>b.priority-a.priority
)
.find(
r=>r.match(input)
);


return rule?.domain ?? "unknown";


}


}
