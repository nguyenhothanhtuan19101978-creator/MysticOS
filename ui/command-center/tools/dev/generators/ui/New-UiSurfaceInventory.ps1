$base = "tools/architecture/ui"

New-Item -ItemType Directory -Force $base | Out-Null

$scanner = Join-Path $base "UiSurfaceScanner.ts"
$classifier = Join-Path $base "UiSurfaceClassifier.ts"
$report = Join-Path $base "UiSurfaceReport.ts"
$run = Join-Path $base "run.ts"

@"
export class UiSurfaceScanner {

    scan(files: string[]) {

        return files.filter(file =>
            file.includes("Surface") ||
            file.includes("Dashboard") ||
            file.includes("Provider") ||
            file.endsWith(".tsx")
        )
    }
}
"@ | Set-Content $scanner


@"
export class UiSurfaceClassifier {

    classify(file: string) {

        if(file.includes("Constitution"))
            return "CONSTITUTION_SPACE"

        if(file.includes("Runtime"))
            return "RUNTIME_SPACE"

        if(file.includes("Agent"))
            return "AGENT_SPACE"

        if(file.includes("Memory"))
            return "MEMORY_SPACE"

        if(file.includes("Intelligence"))
            return "INTELLIGENCE_SPACE"

        if(file.includes("MysticEye"))
            return "FOUNDER_SPACE"

        return "UNKNOWN"
    }
}
"@ | Set-Content $classifier


@"
export class UiSurfaceReport {

    generate(items:any[]) {

        return {
            generatedAt:new Date().toISOString(),
            totalArtifacts:items.length,
            artifacts:items
        }
    }
}
"@ | Set-Content $report


@"
import { UiSurfaceScanner } from "./UiSurfaceScanner"
import { UiSurfaceClassifier } from "./UiSurfaceClassifier"
import { UiSurfaceReport } from "./UiSurfaceReport"

const scanner = new UiSurfaceScanner()
const classifier = new UiSurfaceClassifier()
const reporter = new UiSurfaceReport()

const files = process.argv.slice(2)

const surfaces = scanner.scan(files)
    .map(file=>({
        file,
        space:classifier.classify(file)
    }))

console.log(
    JSON.stringify(
        reporter.generate(surfaces),
        null,
        2
    )
)
"@ | Set-Content $run

Write-Host "UI Surface Inventory generator created"