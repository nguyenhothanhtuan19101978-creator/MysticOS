export class RealityArchitect {

    review(issue: any) {

        return {
            reviewer: "RealityArchitect",
            approved: true,
            issue: issue ?? null,
        };
    }
}