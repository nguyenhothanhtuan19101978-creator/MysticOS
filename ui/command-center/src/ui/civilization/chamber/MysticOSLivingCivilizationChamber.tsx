import {
    MysticOSCivilizationViewport
}
from "../spatial/MysticOSCivilizationViewport";


import {
    FounderGenesisSeal
}
from "../identity/FounderGenesisSeal";


import {
    CivilizationNeuralField
}
from "../neural/CivilizationNeuralField";


import {
    CivilizationAwarenessPulse
}
from "../awareness/CivilizationAwarenessPulse";


export function MysticOSLivingCivilizationChamber(){

return (

<section

data-testid="mysticos-living-civilization-chamber"

className="mysticos-living-civilization-chamber"

>


<FounderGenesisSeal />


<CivilizationNeuralField />


<CivilizationAwarenessPulse />


<MysticOSCivilizationViewport />


</section>

);

}