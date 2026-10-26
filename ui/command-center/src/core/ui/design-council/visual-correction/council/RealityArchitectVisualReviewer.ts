export class RealityArchitectVisualReviewer {

 review(snapshot: unknown) {

        return {
            reviewer: "RealityArchitect",
            approved: true,
            snapshot: snapshot ?? null,
        };
    }
}
