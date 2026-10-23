interface Props {


evolution:number;


children:any;


}



export function AdaptiveRealitySurface({

evolution,

children

}:Props){


return (

<group


scale={

1 + evolution * 0.2

}


>


{children}


</group>


);


}

