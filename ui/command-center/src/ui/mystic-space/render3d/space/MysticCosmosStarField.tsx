
import {
    Points,
    Point,
    PointMaterial
} from "@react-three/drei";

import {
    useFrame
} from "@react-three/fiber";

import {
    useRef
} from "react";

import type * as THREE from "three";

function getStableRandom(index: number, axis: number): number {
    const value = Math.sin(
        (index + 1) * 12.9898 + axis * 78.233
    ) * 43758.5453;

    return value - Math.floor(value);
}

function getCoordinate(
    index: number,
    axis: number,
    min: number,
    max: number
): number {
    return min + getStableRandom(index, axis) * (max - min);
}

export function MysticCosmosStarField() {
    const starFieldRef = useRef<THREE.Group | null>(null);

    const stars = Array.from({ length: 350 });

    useFrame(({ clock }) => {
        if (!starFieldRef.current) {
            return;
        }

        starFieldRef.current.rotation.y =
            clock.elapsedTime * 0.015;
    });

    return (
        <group
            ref={starFieldRef}
            position={[0, 5, -10]}
            data-mystic-cosmos="living"
        >
            <Points>
                {stars.map((_, index) => (
                    <Point
                        key={index}
                        position={[
                            getCoordinate(index, 0, -30, 30),
                            getCoordinate(index, 1, -20, 20),
                            getCoordinate(index, 2, -20, 20)
                        ]}
                    />
                ))}

                <PointMaterial
                    transparent
                    color="#8fa8ff"
                    size={0.045}
                    sizeAttenuation
                    opacity={0.8}
                />
            </Points>
        </group>
    );
}
