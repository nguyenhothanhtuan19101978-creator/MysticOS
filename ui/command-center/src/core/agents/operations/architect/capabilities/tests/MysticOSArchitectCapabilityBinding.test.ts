import {
    MysticOSArchitectCapabilityBindingEngine
} from "../MysticOSArchitectCapabilityBindingEngine";

import {
    MysticOSArchitectCapabilityGateway
} from "../MysticOSArchitectCapabilityGateway";

export function MysticOSArchitectCapabilityBindingTest(){

    const engine =
        new MysticOSArchitectCapabilityBindingEngine();

    const capabilities =
        engine.listCapabilities();

    if (
        capabilities.length !==
        8
    ){

        throw new Error(
            "Expected 8 architect capabilities"
        );

    }

    const worksheet =
        engine.invoke(
            "WORKSHEET_INGESTION",
            "OBSERVE"
        );

    if (
        worksheet.invoked !==
        true
    ){

        throw new Error(
            "Worksheet ingestion capability binding failed"
        );

    }

    const mismatch =
        engine.invoke(
            "WORKSHEET_INGESTION",
            "REASON"
        );

    if (
        mismatch.invoked !==
        false
    ){

        throw new Error(
            "Capability phase mismatch must be rejected"
        );

    }

    const governanceBlocked =
        engine.invoke(
            "UPGRADE_GOVERNANCE",
            "GOVERN",
            "BLOCK"
        );

    if (
        governanceBlocked.authorized !==
        false
    ){

        throw new Error(
            "Blocked governance must not authorize capability"
        );

    }

    const governanceAllowed =
        engine.invoke(
            "UPGRADE_GOVERNANCE",
            "GOVERN",
            "ALLOW"
        );

    if (
        governanceAllowed.authorized !==
        true
    ){

        throw new Error(
            "Allowed governance must authorize capability"
        );

    }

    const executionReview =
        engine.invoke(
            "UPGRADE_EXECUTION_BOUNDARY",
            "EXECUTE",
            "REVIEW"
        );

    if (
        executionReview.authorized !==
        false
    ){

        throw new Error(
            "REVIEW must not authorize execution"
        );

    }

    const gateway =
        new MysticOSArchitectCapabilityGateway();

    const verification =
        gateway.invokeVerificationCapability();

    if (
        verification.invoked !==
        true
    ){

        throw new Error(
            "Verification capability binding failed"
        );

    }

    const feedback =
        gateway.invokeRealityFeedbackCapability();

    if (
        feedback.invoked !==
        true
    ){

        throw new Error(
            "Reality feedback capability binding failed"
        );

    }

    return
        "MysticOS Architect Capability Binding PASS";

}
