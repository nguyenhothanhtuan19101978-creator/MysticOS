interface Props {

    realmId:
        string;


    learningState:
        string;

}



export function MysticRealmExperienceLearningAwarenessSurface({

    realmId,

    learningState

}: Props){


    return (

        <section

            data-realm-learning-awareness="true"

            data-realm-id={realmId}

        >

            <div

                data-learning-state={learningState}

            >

                Learning Awareness:

                {" "}

                {learningState}

            </div>


        </section>

    );

}
