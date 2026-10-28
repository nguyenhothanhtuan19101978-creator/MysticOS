interface Props {

    realmId:
        string;


    reflectionState:
        string;

}



export function MysticRealmExperienceSelfReflectionSurface({

    realmId,

    reflectionState

}: Props){


    return (

        <section

            data-realm-self-reflection="true"

            data-realm-id={realmId}

        >

            <div

                data-reflection-state={reflectionState}

            >

                Self Reflection:

                {" "}

                {reflectionState}

            </div>


        </section>

    );

}
