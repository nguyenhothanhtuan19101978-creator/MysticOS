import {
LivingWorldConsciousnessSurfaceAdapter
}
from "./LivingWorldConsciousnessSurfaceAdapter";



export class LivingWorldConsciousnessSurfaceProvider {



    private adapter =
    new LivingWorldConsciousnessSurfaceAdapter();



    provide(){

        return this.adapter.generate();

    }


}
