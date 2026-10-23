interface Props {


children:any;


}



export function ProceduralEnvironmentRenderer({

children

}:Props){


return (

<group

name="procedural-environment"


>


{children}


</group>


);


}

