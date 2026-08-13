import {
LivingWorldConsciousnessRuntimeBinding
}
from "./LivingWorldConsciousnessRuntimeBinding";



export class LivingWorldConsciousnessRuntimeProvider {



    private binding =
    new LivingWorldConsciousnessRuntimeBinding();



    provide(){

        return this.binding.bind();

    }


}
