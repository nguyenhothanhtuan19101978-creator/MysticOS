import { SpatialIntelligenceDashboardAdapter } from "../SpatialIntelligenceDashboardAdapter";


export function runSpatialDashboardAdapterTest(): boolean {


    const adapter =
        new SpatialIntelligenceDashboardAdapter();


    const view =
        adapter.adapt({

            module:
                "MCK-SPACE-002.0",

            status:
                "APPROVED",

            approved:
                true,

            confidence:
                1,

            timestamp:
                Date.now()

        });


    return (

        view.health === "GREEN"

        &&

        view.confidence === 1

    );

}