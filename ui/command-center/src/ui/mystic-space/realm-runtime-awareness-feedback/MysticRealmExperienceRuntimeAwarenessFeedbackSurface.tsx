interface Props {

    realmId:
        string;


    feedbackState:
        string;

}



export function MysticRealmExperienceRuntimeAwarenessFeedbackSurface({

    realmId,

    feedbackState

}: Props){


    return (

        <section

            data-realm-runtime-awareness-feedback="true"

            data-realm-id={realmId}

        >

            <header

                data-runtime-feedback-state={feedbackState}

            >

                Runtime Awareness Feedback

            </header>


            <div

                data-runtime-awareness-layer="active"

            >

                {feedbackState}

            </div>


        </section>

    );

}
