export class OperationalCommandSurface {


private routes:string[]=[];


registerRoute(

routeId:string

){

 this.routes.push(routeId);

}



getRoutes(){

 return this.routes;

}


}

