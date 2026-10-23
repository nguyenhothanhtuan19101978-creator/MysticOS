/**
 * Mystic Intelligence Framework (MIF)
 *
 * ExecutionLifecycleManager
 *
 * Controls intelligence execution lifecycle.
 *
 * MCK-013
 */


import type {
    IntelligenceExecutionContext,
    ExecutionStatus
} from "../runtime/IntelligenceExecutionContext";





export class ExecutionLifecycleManager {






    create(
        metadata:
            Record<string, unknown> = {}
    ):
    IntelligenceExecutionContext {


        return {

            executionId:
                crypto.randomUUID(),


            status:
                "CREATED",


            startedAt:
                new Date()
                    .toISOString(),


            metadata

        };


    }









    start(
        context:
            IntelligenceExecutionContext
    ):
    IntelligenceExecutionContext {


        context.status =
            "RUNNING";


        return context;

    }









    complete(
        context:
            IntelligenceExecutionContext
    ):
    IntelligenceExecutionContext {


        context.status =
            "COMPLETED";


        context.completedAt =
            new Date()
                .toISOString();



        return context;

    }









    fail(
        context:
            IntelligenceExecutionContext,

        error:
            unknown
    ):
    IntelligenceExecutionContext {


        context.status =
            "FAILED";



        context.completedAt =
            new Date()
                .toISOString();



        context.metadata =
        {

            ...context.metadata,


            error:
                error instanceof Error
                ?
                error.message
                :
                String(error)

        };



        return context;

    }









    is(
        context:
            IntelligenceExecutionContext,

        status:
            ExecutionStatus

    ):
    boolean {


        return (
            context.status === status
        );


    }



}