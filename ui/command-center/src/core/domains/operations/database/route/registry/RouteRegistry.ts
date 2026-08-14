import type {
 Route
}
from "../entities/Route";


export class RouteRegistry {


private routes:Route[]=[];


add(route:Route){

this.routes.push(route);

}


find(id:string){

return this.routes
.find(
x=>x.id===id
);

}


activeRoutes(){

return this.routes
.filter(
x=>x.status==="ACTIVE"
);

}


all(){

return this.routes;

}


}
