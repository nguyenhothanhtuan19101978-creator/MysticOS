import type {
 Driver
}
from "../entities/Driver";


export class DriverRegistry {


private drivers:Driver[]=[];


add(driver:Driver){

this.drivers.push(driver);

}


find(id:string){

return this.drivers
.find(x=>x.id===id);

}


all(){

return this.drivers;

}


}
