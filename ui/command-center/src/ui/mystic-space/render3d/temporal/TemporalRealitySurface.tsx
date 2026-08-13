interface Props {


phase:string;


children:any;


}



export function TemporalRealitySurface({

phase,

children

}:Props){



return (

<group

name={`temporal-${phase}`}

>

{children}

</group>


);


}

