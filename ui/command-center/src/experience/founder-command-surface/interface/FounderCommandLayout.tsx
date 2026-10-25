interface Props {

  children:
    React.ReactNode;

}


export function FounderCommandLayout(
{
 children
}: Props
){

 return (

  <main>

    {children}

  </main>

 );

}

