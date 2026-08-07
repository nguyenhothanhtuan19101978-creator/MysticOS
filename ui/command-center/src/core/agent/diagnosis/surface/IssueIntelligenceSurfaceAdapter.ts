import {

    IssueIntelligenceEngine

} from "../engine/IssueIntelligenceEngine";



import type {

    RepositoryIssueContract

} from "../contract/RepositoryIssueContract";



export class IssueIntelligenceSurfaceAdapter {



    private readonly engine:

        IssueIntelligenceEngine;



    constructor(

        engine?:

            IssueIntelligenceEngine

    ) {

        this.engine =

            engine ??

            new IssueIntelligenceEngine();
    }



    diagnose(

        evidence:

            unknown

    ): RepositoryIssueContract[] {



        return this.engine.analyze(

            evidence

        );
    }
}