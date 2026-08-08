import type {

    ConstitutionIntelligenceHealthRecord

} from "./ConstitutionIntelligenceHealthContract";



export class ConstitutionIntelligenceHealthRegistry {



    private readonly records:

        Map<string, ConstitutionIntelligenceHealthRecord>;





    constructor(){


        this.records = new Map();

    }





    record(

        health:

            ConstitutionIntelligenceHealthRecord

    ):

        void {


        this.records.set(

            health.moduleId,

            health

        );

    }





    get(

        moduleId:

            string

    ):

        ConstitutionIntelligenceHealthRecord | undefined {


        return this.records.get(

            moduleId

        );

    }





    list():

        ConstitutionIntelligenceHealthRecord[] {


        return Array.from(

            this.records.values()

        );

    }

}