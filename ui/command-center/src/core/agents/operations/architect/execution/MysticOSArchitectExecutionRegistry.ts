import type {
    MysticOSArchitectExecutionAuthorization
} from "./MysticOSArchitectExecutionAuthorization";

import type {
    MysticOSArchitectExecutionReceipt
} from "./MysticOSArchitectExecutionReceipt";

export class MysticOSArchitectExecutionRegistry {

    private readonly authorizations =
        new Map<
            string,
            MysticOSArchitectExecutionAuthorization
        >();

    private readonly executions =
        new Map<
            string,
            MysticOSArchitectExecutionReceipt
        >();

    registerAuthorization(
        authorization:MysticOSArchitectExecutionAuthorization
    ){

        if (
            !authorization.sealed
        ){

            throw new Error(
                "Only sealed authorization may be registered."
            );

        }

        this.authorizations.set(
            authorization.authorizationId,
            authorization
        );

        return authorization;

    }

    registerExecution(
        execution:MysticOSArchitectExecutionReceipt
    ){

        if (
            !execution.sealed
        ){

            throw new Error(
                "Only sealed execution receipts may be registered."
            );

        }

        this.executions.set(
            execution.executionId,
            execution
        );

        return execution;

    }

    getExecution(
        executionId:string
    ){

        return this.executions.get(
            executionId
        );

    }

    getByPair(
        pairId:string
    ){

        return [
            ...this.executions.values()
        ].filter(
            execution =>
                execution.pairId ===
                pairId
        );

    }

}
