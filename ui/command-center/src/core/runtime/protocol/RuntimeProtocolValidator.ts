/**
 * MysticOS Runtime Protocol Validator
 *
 * MCK-029A.5.1
 *
 * Validates Runtime Protocol contracts.
 *
 * This file MUST NOT contain:
 * - state transition logic
 * - execution logic
 * - domain logic
 * - authorization decisions
 */



import type {
    RuntimeProtocolRequest
} from "./RuntimeProtocolRequest";


import type {
    RuntimeProtocolContext
} from "./RuntimeProtocolContext";


import type {
    RuntimeProtocolLifecycle
} from "./RuntimeProtocolLifecycle";







export interface RuntimeProtocolValidationResult {


    valid:
        boolean;


    errors:
        string[];

}







export class RuntimeProtocolValidator {





    validateRequest(

        request:
            RuntimeProtocolRequest

    ):
    RuntimeProtocolValidationResult {



        const errors:
            string[] =
            [];



        if(
            !request.id
        ){

            errors.push(
                "Request id is required."
            );

        }



        if(
            !request.operation
        ){

            errors.push(
                "Request operation is required."
            );

        }



        if(
            !request.source
        ){

            errors.push(
                "Request source is required."
            );

        }



        return {

            valid:
                errors.length === 0,


            errors

        };

    }









    validateContext(

        context:
            RuntimeProtocolContext

    ):
    RuntimeProtocolValidationResult {



        const errors:
            string[] =
            [];



        if(
            !context.traceId
        ){

            errors.push(
                "Context traceId is required."
            );

        }



        if(
            !context.operationId
        ){

            errors.push(
                "Context operationId is required."
            );

        }



        return {

            valid:
                errors.length === 0,


            errors

        };

    }









    validateLifecycle(

        lifecycle:
            RuntimeProtocolLifecycle

    ):
    RuntimeProtocolValidationResult {



        const errors:
            string[] =
            [];



        if(
            !lifecycle.request
        ){

            errors.push(
                "Lifecycle request is required."
            );

        }



        if(
            !lifecycle.context
        ){

            errors.push(
                "Lifecycle context is required."
            );

        }



        if(
            !lifecycle.state
        ){

            errors.push(
                "Lifecycle state is required."
            );

        }



        return {

            valid:
                errors.length === 0,


            errors

        };

    }




}