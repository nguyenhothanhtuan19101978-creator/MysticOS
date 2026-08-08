import type {

    ConstitutionIntelligenceRegistryEntry

} from "./ConstitutionIntelligenceRegistryContract";



export class ConstitutionIntelligenceRegistry {



    private readonly modules:

        Map<string, ConstitutionIntelligenceRegistryEntry>;





    constructor(){


        this.modules =

            new Map();

    }





    register(

        entry:

            ConstitutionIntelligenceRegistryEntry

    ):

        void {


        this.modules.set(

            entry.moduleId,

            entry

        );

    }





    get(

        moduleId:

            string

    ):

        ConstitutionIntelligenceRegistryEntry | undefined {


        return this.modules.get(

            moduleId

        );

    }





    list():

        ConstitutionIntelligenceRegistryEntry[] {


        return Array.from(

            this.modules.values()

        );

    }

}