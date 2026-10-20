export class UiSurfaceReport {

    generate(items:{ file:string; space:string }[]) {

        return {
            generatedAt:new Date().toISOString(),
            totalArtifacts:items.length,
            artifacts:items
        }
    }
}
