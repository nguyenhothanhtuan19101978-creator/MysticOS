import type {
    FounderEmergencySignal,
    FounderEmergencyResponseAssessment,
    FounderEmergencySeverity
} from "./FounderEmergencyResponseIntelligenceContract";



export class FounderEmergencyScenarioAnalysisEngine {


    analyze(
        signals:
            FounderEmergencySignal[]
    ):
        FounderEmergencyResponseAssessment {


        const severity =
            this.calculateSeverity(
                signals
            );


        const scenario =
            signals.length > 0
                ? signals[0].scenario
                : "RUNTIME_FAILURE";



        return {

            severity,

            scenario,

            signals,


            responseOptions:
                this.generateOptions(
                    severity
                ),


            requiresFounderDecision:
                true,


            authority:
                "FOUNDER",


            timestamp:
                Date.now()
        };
    }



    private calculateSeverity(
        signals:
            FounderEmergencySignal[]
    ):
        FounderEmergencySeverity {


        const critical =
            signals.some(
                signal =>
                    signal.severity ===
                    "CRITICAL"
            );


        if (
            critical
        ) {

            return "CRITICAL";
        }



        if (
            signals.length >= 3
        ) {

            return "SEVERE";
        }



        if (
            signals.length > 0
        ) {

            return "WARNING";
        }



        return "NORMAL";
    }



    private generateOptions(
        severity:
            FounderEmergencySeverity
    ):
        string[] {


        switch(severity) {


            case "CRITICAL":

                return [

                    "Review emergency protection state",

                    "Assess runtime containment",

                    "Founder decision required"

                ];


            case "SEVERE":

                return [

                    "Increase monitoring",

                    "Prepare protection response"

                ];


            case "WARNING":

                return [

                    "Observe system signals"

                ];


            default:

                return [

                    "No emergency response required"

                ];
        }
    }
}