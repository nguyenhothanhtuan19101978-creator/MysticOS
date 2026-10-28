export interface SpatialDashboardEvidence {

    module: string;

    health: string;

    timestamp: number;

}



export function createSpatialDashboardEvidence(
    view:
        {
            health: string;
            timestamp: number;
        }
): SpatialDashboardEvidence {


    return {

        module:
            "MCK-SPACE-002.1",


        health:
            view.health,


        timestamp:
            view.timestamp

    };

}