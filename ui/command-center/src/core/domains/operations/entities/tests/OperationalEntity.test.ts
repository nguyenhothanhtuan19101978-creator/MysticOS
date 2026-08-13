import type {
 Driver
} from "../Driver";


export function DriverEntityTest(){


const driver:Driver={


id:"DRV-001",


name:"Nguyen Van A",


status:"ACTIVE",


createdAt:Date.now()


};


return driver.status==="ACTIVE";


}
