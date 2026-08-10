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
