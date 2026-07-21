type Props = {

    title: string;

    status: string;

};

export default function CommandNode({

    title,

    status,

}: Props) {

    return (

        <div className="command-node">

            <div className="node-title">

                {title}

            </div>

            <div className="node-status">

                {status}

            </div>

        </div>

    );

}