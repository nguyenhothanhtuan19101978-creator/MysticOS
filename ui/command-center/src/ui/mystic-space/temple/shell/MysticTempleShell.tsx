import {

MysticTempleCore

}

from "./components/MysticTempleCore";


import {

MysticTempleHall

}

from "./components/MysticTempleHall";


export function MysticTempleShell(){


return (

<div

data-mystic-temple-shell="true"

>


<MysticTempleHall />

<MysticTempleCore />


</div>

);


}
