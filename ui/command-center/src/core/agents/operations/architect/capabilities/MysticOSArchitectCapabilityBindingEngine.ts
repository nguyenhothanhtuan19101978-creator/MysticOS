import type {
    MysticOSArchitectCapabilityId
} from "./MysticOSArchitectCapabilityId";

import type {
    MysticOSArchitectCognitivePhase
} from "../cognition/MysticOSArchitectCognitivePhase";

import {
    MysticOSArchitectCapabilityRegistry
} from "./MysticOSArchitectCapabilityRegistry";

export interface MysticOSArchitectCapabilityInvocation {

    capabilityId:
        MysticOSArchitectCapabilityId;

    phase:
        MysticOSArchitectCognitivePhase;

    invoked:boolean;

    authorized:boolean;

    reason:string;

}

export class MysticOSArchitectCapabilityBindingEngine {

    private readonly registry:
        MysticOSArchitectCapabilityRegistry;

    constructor(){

        this.registry =
            new MysticOSArchitectCapabilityRegistry();

    }

    listCapabilities(){

        return this.registry.list();

    }

    invoke(
        capabilityId:
            MysticOSArchitectCapabilityId,

        phase:
            MysticOSArchitectCognitivePhase,

        governanceDecision?:
            "ALLOW" |
            "REVIEW" |
            "BLOCK"
    ):MysticOSArchitectCapabilityInvocation {

        const binding =
            this.registry.find(
                capabilityId
            );

        if (
            !binding
        ){

            return {

                capabilityId,

                phase,

                invoked:false,

                authorized:false,

                reason:
                    "Capability is not registered."

            };

        }

        if (
            !binding.enabled
        ){

            return {

                capabilityId,

                phase,

                invoked:false,

                authorized:false,

                reason:
                    "Capability is disabled."

            };

        }

        if (
            binding.phase !==
            phase
        ){

            return {

                capabilityId,

                phase,

                invoked:false,

                authorized:false,

                reason:
                    "Capability phase mismatch."

            };

        }

        if (
            binding.requiresGovernance &&
            governanceDecision !==
            "ALLOW"
        ){

            return {

                capabilityId,

                phase,

                invoked:false,

                authorized:false,

                reason:
                    "Governance approval is required."

            };

        }

        return {

            capabilityId,

            phase,

            invoked:true,

            authorized:true,

            reason:
                "Capability binding authorized."

        };

    }

}
