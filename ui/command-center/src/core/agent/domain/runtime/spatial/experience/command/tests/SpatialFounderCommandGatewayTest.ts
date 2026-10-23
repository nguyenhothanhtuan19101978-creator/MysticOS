import {
    SpatialFounderCommandGateway
}
from "../SpatialFounderCommandGateway";


const gateway =
new SpatialFounderCommandGateway({

    commandType:
        "focus",


    target:
        "constitution-core-node"

});


const command =
    gateway.execute();



if (
    command.commandId !==
        "founder-spatial-command"
) {

    throw new Error(
        "Spatial command identity failed"
    );

}



if (
    command.commandType !==
        "focus"
) {

    throw new Error(
        "Spatial command type failed"
    );

}



if (
    command.target !==
        "constitution-core-node"
) {

    throw new Error(
        "Spatial command target failed"
    );

}



if (
    command.state !==
        "executed"
) {

    throw new Error(
        "Spatial command execution failed"
    );

}



console.log(
    "SpatialFounderCommandGatewayTest PASS",
    command
);
