/**
 * MysticOS Runtime Healing
 *
 * Runtime Healing Impact Evidence Pipeline v1.0
 *
 * MCK-029A.5.3
 *
 * Responsibility:
 * - Compose impact evidence observation chain
 * - Produce readonly evidence state
 *
 * Boundary:
 * - Evidence composition only
 * - No execution
 * - No authorization
 * - No mutation
 */


import type {
    RuntimeHealingImpactExecutionBoundaryState
} from "../execution/boundary/RuntimeHealingImpactExecutionBoundaryState";


import {
    RuntimeHealingImpactLifecycleIntegrationKernel
} from "../lifecycle/kernel/RuntimeHealingImpactLifecycleIntegrationKernel";


import {
    RuntimeHealingImpactLifecycleObserver
} from "../lifecycle/observer/RuntimeHealingImpactLifecycleObserver";


import {
    RuntimeHealingImpactEvidencePublisher
} from "./publisher/RuntimeHealingImpactEvidencePublisher";


import type {
    RuntimeHealingImpactEvidencePublisherState
} from "./publisher/RuntimeHealingImpactEvidencePublisherState";




export class RuntimeHealingImpactEvidencePipeline {



    private readonly kernel:
        RuntimeHealingImpactLifecycleIntegrationKernel;



    private readonly observer:
        RuntimeHealingImpactLifecycleObserver;



    private readonly publisher:
        RuntimeHealingImpactEvidencePublisher;




    constructor(){


        this.kernel =
            new RuntimeHealingImpactLifecycleIntegrationKernel();


        this.observer =
            new RuntimeHealingImpactLifecycleObserver();


        this.publisher =
            new RuntimeHealingImpactEvidencePublisher();

    }






    public publish(
        boundary:
            RuntimeHealingImpactExecutionBoundaryState
    ):
        RuntimeHealingImpactEvidencePublisherState {


        const lifecycleState =
            this.kernel.integrate(
                boundary
            );



        const observation =
            this.observer.observe(
                lifecycleState
            );



        return this.publisher.publish(
            observation
        );

    }

}