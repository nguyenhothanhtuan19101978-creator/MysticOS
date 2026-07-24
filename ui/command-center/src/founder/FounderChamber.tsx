import {FounderStatus}
from "./FounderStatus";


import {MysticAvatar}
from "../companion/MysticAvatar";


import {RootCommandPanel}
from "./RootCommandPanel";

import MysticCompanionPanel
from "../companion/MysticCompanionPanel";



export default function FounderChamber(){


return (

<div>


<h1>
🔱 Founder Chamber
</h1>


<p>
Identity:
{FounderStatus.identity}
</p>


<p>
Authority:
{FounderStatus.authority}
</p>


<p>
Mode:
{FounderStatus.mode}
</p>


<MysticAvatar />
<MysticCompanionPanel />



<RootCommandPanel />


</div>

);


}
