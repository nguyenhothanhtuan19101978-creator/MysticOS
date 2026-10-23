interface Props {


name:string;


children:any;


}



export function CivilizationZoneRenderer({

name,

children

}:Props){


return (

<group

name={name}

>

{children}

</group>


);


}

