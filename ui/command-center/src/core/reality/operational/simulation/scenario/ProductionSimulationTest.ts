import {
 OperationalProductionSimulation
}
from "../OperationalProductionSimulation";


const simulation =
new OperationalProductionSimulation();


const result =
simulation.run();


if(result.result!=="PASS"){

 throw new Error(
 "Production simulation failed"
 );

}


console.log(
"Production Simulation PASS"
);

