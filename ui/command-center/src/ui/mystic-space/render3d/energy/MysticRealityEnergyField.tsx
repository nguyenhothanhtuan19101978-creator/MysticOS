
import {
    Points,
    PointMaterial,
    Point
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

export function MysticRealityEnergyField() {
    const pointsRef = useRef<THREE.Group | null>(null);

    const particles = Array.from({ length: 120 });

    useFrame(({ clock }) => {
        if (!pointsRef.current) {
            return;
        }

        pointsRef.current.rotation.y = clock.elapsedTime * 0.05;
        pointsRef.current.position.y =
            Math.sin(clock.elapsedTime * 0.4) * 0.08;
    });

    return (
        <group
            ref={pointsRef}
            position={[0, 2, 0]}
            data-reality-energy-dust="living"
        >
            <Points>
                {particles.map((_, index) => (
                    <Point
                        key={index}
                        position={[
                            getCoordinate(index, 0, -5, 5),
                            getCoordinate(index, 1, 0, 5),
                            getCoordinate(index, 2, -5, 5)
                        ]}
                    />
                ))}

                <PointMaterial
                    transparent
                    color="#00d9ff"
                    size={0.06}
                    sizeAttenuation
                    opacity={0.75}
                />
            </Points>
        </group>
    );
}
