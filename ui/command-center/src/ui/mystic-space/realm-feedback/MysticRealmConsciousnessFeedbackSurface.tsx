interface Props {

    realmId:
        string;


    feedback:
        string;

}



export function MysticRealmConsciousnessFeedbackSurface({

    realmId,

    feedback

}: Props){


    return (

        <section

            data-realm-feedback-surface="true"

            data-realm-id={realmId}

        >

            <div

                data-consciousness-feedback="active"

            >

                {feedback}

            </div>


        </section>

    );

}
