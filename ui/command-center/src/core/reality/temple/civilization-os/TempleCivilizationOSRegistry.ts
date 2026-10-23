
import type {
TempleCivilizationKernel
}
from "./TempleCivilizationKernel";


export class TempleCivilizationOSRegistry {


private kernels:
TempleCivilizationKernel[];



constructor(){

this.kernels=[];

}



register(
kernel:TempleCivilizationKernel
){

this.kernels.push(
kernel
);

}



list(){

return this.kernels;

}


}

