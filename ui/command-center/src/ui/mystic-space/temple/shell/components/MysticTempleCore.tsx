interface Props {

state?:string;

}


export function MysticTempleCore({

state="MANIFESTED_SHELL"

}:Props){


return (

<div

data-temple-core="true"

data-state={state}

>

<div>

â—‰

</div>

</div>

);


}
