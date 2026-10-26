export class UIArchitectVisualReviewer {

 review(snapshot: unknown) {

        return {
            reviewer: "UIArchitect",
            approved: true,
            snapshot: snapshot ?? null,
        };
    }
}
