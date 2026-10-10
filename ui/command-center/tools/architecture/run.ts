/**
 * MysticOS Architecture Analyzer
 *
 * Architecture Runner
 *
 * MCK-019.C.6.6.1.1
 *
 * Pipeline:
 *
 * DependencyScanner
 *        |
 *        v
 * ImportGraph
 *        |
 *        +--> CircularDetector
 *        |
 *        +--> LayerValidator
 *        |
 *        v
 * ArchitectureReport
 *        |
 *        v
 * ArchitectureIntelligenceRunner
 *        |
 *        +--> ArchitectureScore
 *        |
 *        +--> RiskAnalyzer
 *        |
 *        +--> TrendAnalyzer
 *        |
 *        +--> ArchitectureInsight
 *        |
 *        +--> ArchitectureHistory
 *        |
 *        +--> EvolutionAnalyzer
 *        |
 *        v
 * ArchitectureBaseline
 *        |
 *        v
 * RegressionGuard
 *
 */
import fs from "fs";
import path from "path";

import {
    DependencyScanner
} from "./DependencyScanner";


import {
    CircularDetector
} from "./CircularDetector";


import {
    LayerValidator
} from "./LayerValidator";


import {
    ArchitectureReport
} from "./ArchitectureReport";


import {
    ArchitectureBaselineManager
} from "./ArchitectureBaseline";


import {
    RegressionGuard
} from "./RegressionGuard";


import {
    ArchitectureIntelligenceRunner
} from "./ArchitectureIntelligenceRunner";

import {
    GovernanceResolver
} from "./governance/GovernanceResolver";

import {
    ViolationIdentityMapper
} from "./governance/ViolationIdentityMapper";





console.log(
    "🚀 MysticOS Architecture Analysis Started"
);





// =====================================
// Dependency Scan
// =====================================


const scanner =
    new DependencyScanner();



const graph =
    scanner.scan({

        root:
            "src"

    });



console.log(
    `Files scanned: ${graph.getNodes().length}`
);







// =====================================
// Circular Detection
// =====================================


const circularDetector =
    new CircularDetector(
        graph
    );



const circularReport =
    circularDetector.detect();



console.log(
    `Cycles found: ${circularReport.cycles.length}`
);









// =====================================
// Layer Validation
// =====================================


const layerValidator =
    new LayerValidator(
        graph
    );



const layerReport =
    layerValidator.validate();



console.log(
    `Layer violations: ${layerReport.violations.length}`
);









// =====================================
// Architecture Report
// =====================================



// =====================================
// Governance Resolution
// =====================================

const violationIdentityMapper =
    new ViolationIdentityMapper();


const governanceResolver =
    new GovernanceResolver();


const violationIdentities =
    violationIdentityMapper.mapMany(
        layerReport.violations
    );


const effectiveViolations =
    governanceResolver.resolve(
        violationIdentities
    );
const approvedViolations =
    violationIdentities.filter(
        violation =>
            governanceResolver.isApproved(violation)
    );

console.log(
    `Effective violations: ${effectiveViolations.length}`
);

const architectureReport =
    ArchitectureReport.generate(
        graph,
        circularReport,
        layerReport,
        {
            effectiveViolations,
            approvedViolations
        }
    );

// =====================================
// Persist Architecture Evidence
// =====================================

fs.writeFileSync(
    path.resolve(
        "architecture-report.json"
    ),
    JSON.stringify(
        architectureReport,
        null,
        4
    ),
    "utf8"
);

console.log(
    "✅ Architecture Report Generated"
);









// =====================================
// Architecture Intelligence
// =====================================


const intelligence =
    ArchitectureIntelligenceRunner.run(
        architectureReport
    );





console.log(
    "🧠 Architecture Intelligence Generated"
);



console.log(
    `Health Score: ${intelligence.score.score}/100`
);



console.log(
    `Health Status: ${intelligence.score.health}`
);



console.log(
    `Risk Level: ${intelligence.risk.level}`
);



console.log(
    `Trend: ${intelligence.trend.direction}`
);





console.log(
    "🧬 Architecture Evolution Generated"
);



console.log(
    `Evolution: ${intelligence.evolution.direction}`
);



console.log(
    `Score Change: ${intelligence.evolution.scoreChange}`
);



console.log(
    `Stability: ${intelligence.evolution.stability}`
);









// =====================================
// Architecture Baseline
// =====================================


const baselineManager =
    new ArchitectureBaselineManager();





const metrics =
{

    filesScanned:
        architectureReport.summary.files,


    cycles:
        architectureReport.summary.cycles,


    /**
     * FIX MCK-A1.2.2
     *
     * Use actual layer validation result.
     *
     * Do not use summary.violations because
     * it represents aggregated report violations.
     */
    layerViolations:
        effectiveViolations.length

};






const baseline =
    baselineManager.loadBaseline();






if(
    !baseline
){

    baselineManager.createBaseline(
        metrics
    );


    console.log(
        "📌 Architecture Baseline Created"
    );


}
else
{

    const comparison =
        baselineManager.compare(
            metrics
        );


    console.log(
        `Architecture Baseline Status: ${comparison.status}`
    );



    if(
        comparison.differences.length > 0
    ){

        console.log(
            "Architecture Differences:"
        );


        comparison.differences.forEach(
            difference =>
            {

                console.log(
                    "- " + difference
                );

            }
        );

    }

}









// =====================================
// Regression Guard
// =====================================


const regressionGuard =
    new RegressionGuard();





const regressionResult =
    regressionGuard.evaluate(
        metrics
    );





console.log(
    "🛡️ Regression Guard"
);



console.log(
    `Status: ${regressionResult.status}`
);





if(
    regressionResult.reasons.length > 0
){

    console.log(
        "Reasons:"
    );


    regressionResult.reasons.forEach(
        reason =>
        {

            console.log(
                "- " + reason
            );

        }
    );

}








// =====================================
// Architecture Gate
// =====================================


if(
    regressionResult.status === "BLOCK"
){

    console.error(
        "❌ Architecture Regression Detected"
    );


    process.exitCode = 1;


}
else
{

    console.log(
        "✅ Architecture Governance Passed"
    );

}