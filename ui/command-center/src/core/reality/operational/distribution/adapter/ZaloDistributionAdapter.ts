import {
 DistributionPackage
}
from "../model/DistributionPackage";


export class ZaloDistributionAdapter {


send(

payload:DistributionPackage

){


return {

channel:"ZALO",

status:"READY",

payload

};


}


}

