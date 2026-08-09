export interface SpatialComponent {

    id: string;

    type: string;

    position: {

        x: number;

        y: number;

        z: number;

    };

    visible: boolean;

    metadata: Record<string, unknown>;

}