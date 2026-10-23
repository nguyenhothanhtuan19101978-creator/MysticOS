export class RealityArchitectVisualReviewer {

    review(snapshot: any) {

        return {
            reviewer: "RealityArchitect",
            approved: true,
            snapshot: snapshot ?? null,
        };
    }
}