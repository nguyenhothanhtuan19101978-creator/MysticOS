export interface GenesisSignatureProps {

    name: string;

    title?: string;

}



export function GenesisSignature(
{
name,
title = "Founder Genesis"
}: GenesisSignatureProps
){


return (

<div

data-testid="genesis-signature"

className="genesis-signature"

>


<div>

{name}

</div>


<div>

{title}

</div>


</div>

);


}
