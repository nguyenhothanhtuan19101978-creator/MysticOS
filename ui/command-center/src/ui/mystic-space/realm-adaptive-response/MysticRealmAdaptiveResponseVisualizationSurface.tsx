interface Props {

    realmId:
        string;


    responseState:
        string;


}



export function MysticRealmAdaptiveResponseVisualizationSurface({

    realmId,

    responseState

}: Props){


    return (

        <section

            data-realm-adaptive-response-surface="true"

            data-realm-id={realmId}

        >

            <div

                data-adaptive-state={responseState}

            >

                Adaptive Response:

                {" "}

                {responseState}

            </div>


        </section>

    );

}
