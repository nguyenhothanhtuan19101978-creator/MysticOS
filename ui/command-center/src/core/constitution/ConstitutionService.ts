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




export interface ConstitutionStatus {


    id:string;


    initialized:boolean;


    active:boolean;


    auditReady:boolean;


    timestamp:number;


}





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



    private initialized =
        false;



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


        this.initialized =
            true;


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







    getStatus():

    ConstitutionStatus {


        return {


            id:
                this.id,


            initialized:
                this.initialized,


            active:
                this.active,


            auditReady:
                true,


            timestamp:
                Date.now()


        };


    }







    isActive():

    boolean {


        return this.active;


    }


}