export class ReactRealityObserver {


observe(registry:any){


return registry.list().map(

(item:any)=>{


return {


id:item.id,


component:item.component,


layer:item.layer,


mounted:true


};


}

);


}


}

