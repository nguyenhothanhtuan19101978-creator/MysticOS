import type {
    MysticOSArchitectRiskAssessment
} from "./MysticOSArchitectRiskAssessment";

export class MysticOSArchitectRiskRegistry {

    private readonly assessments =
        new Map<
            string,
            MysticOSArchitectRiskAssessment
        >();

    register(
        assessment:MysticOSArchitectRiskAssessment
    ){

        if (
            !assessment.sealed
        ){

            throw new Error(
                "Only sealed risk assessments may be registered."
            );

        }

        this.assessments.set(
            assessment.assessmentId,
            assessment
        );

        return assessment;

    }

    getForPair(
        pairId:string
    ){

        return [
            ...this.assessments.values()
        ].filter(
            assessment =>
                assessment.pairId ===
                pairId
        );

    }

    getCritical(
        pairId:string
    ){

        return [
            ...this.assessments.values()
        ].filter(
            assessment =>
                assessment.pairId === pairId &&
                assessment.level ===
                "CRITICAL"
        );

    }

}
