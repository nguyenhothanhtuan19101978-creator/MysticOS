/**
 * Mystic Intelligence Framework (MIF)
 *
 * createIntelligenceObservability
 *
 * Composition root for
 * Intelligence Observability layer.
 *
 * MCK-027.8
 */



import {
    IntelligenceObservabilityService
}
from "./IntelligenceObservabilityService";



import {
    CommandExecutionMonitor
}
from "./CommandExecutionMonitor";



import {
    ExecutionTelemetryStore
}
from "../telemetry/ExecutionTelemetryStore";








export function createIntelligenceObservability(

    telemetryStore:
        ExecutionTelemetryStore

):

IntelligenceObservabilityService {




    const monitor =

        new CommandExecutionMonitor(

            () =>
                telemetryStore.list()

        );







    return new IntelligenceObservabilityService(

        monitor

    );



}