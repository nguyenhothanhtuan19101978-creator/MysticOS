import type {
 Vehicle
}
from "../entities/Vehicle";


export class VehicleRegistry {


private vehicles:Vehicle[]=[];


add(vehicle:Vehicle){

this.vehicles.push(vehicle);

}


find(id:string){

return this.vehicles
.find(x=>x.id===id);

}


available(){

return this.vehicles
.filter(
x=>x.status==="ACTIVE"
);

}


all(){

return this.vehicles;

}


}
