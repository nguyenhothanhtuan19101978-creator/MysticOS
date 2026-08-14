import {
 ZaloDistributionAdapter
}
from "../adapter/ZaloDistributionAdapter";


export class OperationalDistributionService {


constructor(

private adapter:ZaloDistributionAdapter

){}



publish(

packageData:any

){


return this.adapter.send(packageData);


}


}

