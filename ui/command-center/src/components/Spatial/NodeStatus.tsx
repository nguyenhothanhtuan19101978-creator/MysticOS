type Props = {

    value: string;

};

export default function NodeStatus({

    value,

}: Props) {

    return (

        <span>

            {value}

        </span>

    );

}