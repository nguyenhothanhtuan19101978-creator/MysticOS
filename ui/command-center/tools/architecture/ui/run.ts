import { UiWorkspaceDiscovery }
from "./UiWorkspaceDiscovery";

import { UiSurfaceScanner }
from "./UiSurfaceScanner";

import { UiSurfaceClassifier }
from "./UiSurfaceClassifier";

import { UiSurfaceInventoryWriter }
from "./UiSurfaceInventoryWriter";


const discovery =
    new UiWorkspaceDiscovery();


const scanner =
    new UiSurfaceScanner();


const classifier =
    new UiSurfaceClassifier();


const writer =
    new UiSurfaceInventoryWriter();



const files =
    discovery.discover(
        "src"
    );



const artifacts =
    scanner.scan(
        files
    )
    .map(
        file=>({

            file,

            space:
                classifier.classify(
                    file
                )

        })
    );



const report =
    writer.write(
        artifacts
    );


console.log(
    JSON.stringify(
        report,
        null,
        2
    )
);
