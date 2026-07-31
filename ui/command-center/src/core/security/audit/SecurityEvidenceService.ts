import type {
    SecurityAuditTimelineRecord
}
from "./SecurityAuditTimelineRegistry";


import {
    securityAuditTimelineRegistry
}
from "./SecurityAuditTimelineRegistry";





export class SecurityEvidenceService {



    getTimeline():

        SecurityAuditTimelineRecord[] {


        return (

            securityAuditTimelineRegistry.list()

        );


    }






    getLatest(

        count:number = 20

    ):

        SecurityAuditTimelineRecord[] {


        return (

            securityAuditTimelineRegistry.latest(

                count

            )

        );


    }






    getByType(

        type:SecurityAuditTimelineRecord["type"]

    ):

        SecurityAuditTimelineRecord[] {


        return (

            this.getTimeline()

                .filter(

                    record =>

                        record.type === type

                )

        );


    }






    getThreatSignals():

        SecurityAuditTimelineRecord[] {


        return this.getByType(

            "THREAT_SIGNAL"

        );


    }






    getGovernanceReviews():

        SecurityAuditTimelineRecord[] {


        return this.getByType(

            "GOVERNANCE_REVIEW"

        );


    }






    getResponsePlans():

        SecurityAuditTimelineRecord[] {


        return this.getByType(

            "RESPONSE_PLAN"

        );


    }


}





export const securityEvidenceService =

    new SecurityEvidenceService();
