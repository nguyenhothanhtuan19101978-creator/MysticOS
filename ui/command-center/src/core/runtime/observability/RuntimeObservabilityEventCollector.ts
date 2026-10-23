/**
 * MysticOS Runtime Observability Event Collector
 *
 * MCK-029A.5.10.2
 *
 * Responsibility:
 * - Observe runtime events
 * - Convert events into observability evidence
 *
 * Boundary:
 * - No execution logic
 * - No healing logic
 * - No governance logic
 * - No mutation logic
 */


import {

    runtimeEventStream

} from "../../events/RuntimeEventStream";


import type {

    RuntimeEvent

} from "../../events/RuntimeEvent";


import {

    toRuntimeObservabilityEvent

} from "../../events/RuntimeEventObservabilityAdapter";


import {

    RuntimeObservabilityEvidencePipeline

} from "./evidence/RuntimeObservabilityEvidencePipeline";


import {

    runtimeObservabilityEvidenceRegistry

} from "./evidence/RuntimeObservabilityEvidenceRegistry";







export class RuntimeObservabilityEventCollector {



    private readonly pipeline:

        RuntimeObservabilityEvidencePipeline;



    private unsubscribe?:

        () => void;





    constructor(){


        this.pipeline =

            new RuntimeObservabilityEvidencePipeline();


    }








    start():void {


        this.unsubscribe =

            runtimeEventStream.subscribe(

                (
                    event:RuntimeEvent
                ) => {


                    const observabilityEvent =

                        toRuntimeObservabilityEvent(
                            event
                        );



                    const evidence =

                        this.pipeline.publish(
                            observabilityEvent
                        );



                    runtimeObservabilityEvidenceRegistry.register(
                        evidence
                    );


                }

            );


    }








    stop():void {


        if(this.unsubscribe){

            this.unsubscribe();

            this.unsubscribe = undefined;

        }

    }


}