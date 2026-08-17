export class ReactRealityRegistry {


private components:any[]=[];



register(component:any){


this.components.push(component);


}



list(){


return this.components;


}


}

