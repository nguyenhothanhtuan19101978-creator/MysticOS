import {
    FounderSupremeStateAggregator
} from "../state/FounderSupremeStateAggregator";

import {
    FounderSupremeStateCommandCenterAdapter
} from "../command/FounderSupremeStateCommandCenterAdapter";

import {
    FounderSupremeGovernanceDashboardSurface
} from "../command/FounderSupremeGovernanceDashboardSurface";


export interface FounderSupremeIntegrationResult {

    success: boolean;

    checks: string[];
}



export class FounderSupremeGovernanceIntegrationTest {


    run():
        FounderSupremeIntegrationResult {


        const checks: string[] = [];



        const aggregator =
            new FounderSupremeStateAggregator();



        const supremeState =
            aggregator.aggregate({

                intentAvailable:
                    true,

                sovereigntyActive:
                    true,

                continuityProtected:
                    true,

                emergencyProtectionActive:
                    false
            });



        if (
            supremeState.sovereigntyActive
        ) {

            checks.push(
                "Founder sovereignty connected"
            );
        }



        const adapter =
            new FounderSupremeStateCommandCenterAdapter();



        const dashboardState =
            adapter.map(
                supremeState
            );



        if (
            dashboardState.authority ===
            "FOUNDER"
        ) {

            checks.push(
                "Command center adapter connected"
            );
        }



        const surface =
            new FounderSupremeGovernanceDashboardSurface();



        const view =
            surface.render(
                dashboardState
            );



        if (
            view.governanceStatus
        ) {

            checks.push(
                "Governance dashboard surface active"
            );
        }



        return {

            success:
                checks.length === 3,

            checks

        };
    }
}