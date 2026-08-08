import type {
    WorldEventContract
} from "../WorldEventContract";


import {
    WorldEventBus
} from "../WorldEventBus";


import {
    WorldEventRouter
} from "../WorldEventRouter";


import {
    GovernanceEventFilter
} from "../GovernanceEventFilter";



export class ThreeWorldsEventBusIntegrationTest {


    run() {


        const bus =
            new WorldEventBus();


        const router =
            new WorldEventRouter();


        const governanceFilter =
            new GovernanceEventFilter();



        let received = false;



        bus.subscribe(
            () => {

                received = true;

            }
        );



        const event:
            WorldEventContract =
        {

            eventId:
                "EVENT-001",


            sourceWorld:
                "MACHINE_WORLD",


            targetWorld:
                "CONSTITUTION_WORLD",


            eventType:
                "EXECUTION_COMPLETED",


            payload:
            {
                executionId:
                    "EXEC-001",

                status:
                    "SUCCESS"
            },


            evidenceId:
                "EV-001",


            timestamp:
                Date.now()

        };



        const route =
            router.route(
                event
            );



        const governance =
            governanceFilter.evaluate(
                event
            );



        if (
            route.routed &&
            governance.allowed
        ) {

            bus.publish(
                event
            );

        }



        return {

            routed:
                route.routed,


            governance:
                governance.allowed,


            delivered:
                received

        };

    }

}