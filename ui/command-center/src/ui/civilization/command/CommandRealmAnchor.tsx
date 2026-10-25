export interface RealmAnchorProps {

name:string;

}


export function CommandRealmAnchor(
{
name
}:RealmAnchorProps
){

return (

<div
className="realm-anchor"
>

◇ {name}

</div>

);

}