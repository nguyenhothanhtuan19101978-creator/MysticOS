export interface MysticRuntimeBinding {


    status:

        string;



    health:

        string;



   services: number;
   worlds: number;
   lifecycle: string;
}



export interface MysticIntelligenceBinding {


    state:

        string;



    confidence:

        number;



    observations:

        number;

}



export interface MysticGovernanceBinding {


    state:

        string;



    evidence:

        number;



    approved:

        boolean;

}



export interface MysticSpatialBindingContract {


    runtime:

        MysticRuntimeBinding;



    intelligence:

        MysticIntelligenceBinding;



    governance:

        MysticGovernanceBinding;

}