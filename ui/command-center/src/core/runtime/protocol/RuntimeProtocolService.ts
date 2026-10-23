/**
 * MysticOS Runtime Protocol Service
 *
 * MCK-029A.5.4
 *
 * MCK-030.3
 *
 * Coordinates Runtime Protocol capabilities.
 *
 * Flow:
 *
 * Request
 *    ↓
 * Validator
 *    ↓
 * Constitution Guard
 *    ↓
 * Protocol Machine
 *    ↓
 * Evidence
 *    ↓
 * History
 *
 *
 * This file MUST NOT contain:
 * - domain logic
 * - healing logic
 * - governance implementation
 * - infrastructure execution
 */



import {
    RuntimeProtocolMachine
} from "./RuntimeProtocolMachine";



import {
    RuntimeProtocolValidator
} from "./RuntimeProtocolValidator";



import {
    RuntimeProtocolHistory
} from "./RuntimeProtocolHistory";



import type {
    RuntimeProtocolEvidence
} from "./RuntimeProtocolEvidence";



import type {
    RuntimeProtocolRequest
} from "./RuntimeProtocolRequest";



import type {
    RuntimeProtocolContext
} from "./RuntimeProtocolContext";



import type {
    RuntimeProtocolState
} from "./RuntimeProtocolState";



import {
    RuntimeProtocolConstitutionGuard
} from "../../constitution/runtime/RuntimeProtocolConstitutionGuard";








export class RuntimeProtocolService {





    private readonly machine:
        RuntimeProtocolMachine;



    private readonly validator:
        RuntimeProtocolValidator;



    private readonly history:
        RuntimeProtocolHistory;



    private readonly constitutionGuard:
        RuntimeProtocolConstitutionGuard;









    constructor(){


        this.machine =
            new RuntimeProtocolMachine();



        this.validator =
            new RuntimeProtocolValidator();



        this.history =
            new RuntimeProtocolHistory();



        this.constitutionGuard =
            new RuntimeProtocolConstitutionGuard();


    }









    transition(

        current:
            RuntimeProtocolState,


        next:
            RuntimeProtocolState,


        request:
            RuntimeProtocolRequest,


        context:
            RuntimeProtocolContext

    ):
    RuntimeProtocolEvidence {





        const requestValidation =
            this.validator
                .validateRequest(
                    request
                );



        if(
            !requestValidation.valid
        ){

            throw new Error(

                requestValidation.errors
                    .join(", ")

            );

        }








        const contextValidation =
            this.validator
                .validateContext(
                    context
                );



        if(
            !contextValidation.valid
        ){

            throw new Error(

                contextValidation.errors
                    .join(", ")

            );

        }









        const constitutionDecision =
            this.constitutionGuard
                .evaluate(
                    request
                );



        if(
            constitutionDecision.status ===
            "DENIED"
        ){

            throw new Error(

                constitutionDecision.reason

            );

        }









        const state =
            this.machine.transition(

                current,

                next

            );









        const evidence:
            RuntimeProtocolEvidence =

        {


            id:
                crypto.randomUUID(),



            operationId:
                request.id,



            state,



            timestamp:
                Date.now(),



            source:
                request.source,



            payload:{


                constitution:

                {

                    status:
                        constitutionDecision.status,


                    reason:
                        constitutionDecision.reason


                }


            }


        };









        this.history.record(
            evidence
        );



        return evidence;


    }









    historyRecords():

    RuntimeProtocolEvidence[] {


        return this.history.all();


    }





}