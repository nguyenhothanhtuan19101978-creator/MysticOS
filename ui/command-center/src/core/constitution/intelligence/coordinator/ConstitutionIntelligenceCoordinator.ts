import {

    ConstitutionEvidenceFederationEngine

} from "../evidence/ConstitutionEvidenceFederationEngine";



import {

    ConstitutionIntelligenceReportGenerator

} from "../evidence/ConstitutionIntelligenceReportGenerator";



import {

    ConstitutionGovernanceEvidenceAdapter

} from "../evidence/adapter/ConstitutionGovernanceEvidenceAdapter";



import {

    ConstitutionIntelligenceSurfaceAdapter

} from "../../surface/ConstitutionIntelligenceSurfaceAdapter";


import type {

    ConstitutionIntelligenceCoordinatorRequest,

    ConstitutionIntelligenceCoordinatorResult

} from "./ConstitutionIntelligenceCoordinatorContract";



export class ConstitutionIntelligenceCoordinator {



    private readonly federation:

        ConstitutionEvidenceFederationEngine;



    private readonly report:

        ConstitutionIntelligenceReportGenerator;



    private readonly governance:

        ConstitutionGovernanceEvidenceAdapter;



    private readonly surface:

        ConstitutionIntelligenceSurfaceAdapter;




    constructor(){


        this.federation =

            new ConstitutionEvidenceFederationEngine();



        this.report =

            new ConstitutionIntelligenceReportGenerator();



        this.governance =

            new ConstitutionGovernanceEvidenceAdapter();



        this.surface =

            new ConstitutionIntelligenceSurfaceAdapter();

    }





    execute(

        request:

            ConstitutionIntelligenceCoordinatorRequest

    ):

        ConstitutionIntelligenceCoordinatorResult {



        const evidence =

            this.federation.federate(

                request.constitutionId,

                [

                    {

                        evidenceId:

                            "STATUS-INTELLIGENCE",


                        type:

                            "STATUS",


                        source:

                            "Constitution Intelligence",


                        summary:

                            "Constitution status collected",


                        confidence:

                            0.9,


                        timestamp:

                            Date.now()

                    }

                ]

            );





        const report =

            this.report.generate(

                request.constitutionId,

                evidence.evidence

            );





        const governance =

            this.governance.adapt(

                report

            );





        const surface =

            this.surface.adapt(

                report

            );





        return {


            constitutionId:

                surface.constitutionId,


            health:

                surface.health,


            confidence:

                surface.confidence,


            evidenceCount:

                surface.evidenceCount,


            governanceReady:

                governance.confidence >= 0.8,


            surfaceReady:

                true,


            generatedAt:

                Date.now()

        };

    }

}