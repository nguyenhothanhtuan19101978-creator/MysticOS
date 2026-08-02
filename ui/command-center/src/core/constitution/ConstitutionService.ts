/**
 * MysticOS Constitution Service
 *
 * Core constitutional service.
 *
 * Managed by MysticOS Kernel lifecycle.
 */


import type {

    IService

} from "../kernel/types";


import {

    ConstitutionKernel

} from "./ConstitutionKernel";


import {

    ConstitutionRegistry

} from "./ConstitutionRegistry";


import {

    ConstitutionAudit

} from "./ConstitutionAudit";


import type {

    ConstitutionRequest,

    ConstitutionRule,

    ConstitutionDecision

} from "./ConstitutionTypes";



export class ConstitutionService
implements IService {


    public readonly id =
        "constitution";



    public readonly kernel:
        ConstitutionKernel;



    public readonly registry:
        ConstitutionRegistry;



    public readonly audit:
        ConstitutionAudit;



    private active =
        false;



    constructor(){


        this.kernel =
            new ConstitutionKernel();



        this.registry =
            new ConstitutionRegistry();



        this.audit =
            new ConstitutionAudit();


    }





    async initialize():

    Promise<void>{


        console.log(

            "🏛 Constitution Service Initializing"

        );


    }





    async start():

    Promise<void>{


        this.active =
            true;


        console.log(

            "🏛 Constitution Service ONLINE"

        );


    }





    async stop():

    Promise<void>{


        this.active =
            false;


        console.log(

            "🏛 Constitution Service STOPPED"

        );


    }





    async dispose():

    Promise<void>{


        console.log(

            "🏛 Constitution Service DISPOSED"

        );


    }





    evaluate(

        request:ConstitutionRequest

    ):ConstitutionDecision{


        const decision =

            this.kernel.evaluate(
                request
            );



        this.audit.record(

            request,

            decision

        );



        return decision;


    }





    registerRule(

        rule:ConstitutionRule

    ){


        this.registry.register(

            rule

        );


    }





    isActive():

    boolean {


        return this.active;


    }


}
