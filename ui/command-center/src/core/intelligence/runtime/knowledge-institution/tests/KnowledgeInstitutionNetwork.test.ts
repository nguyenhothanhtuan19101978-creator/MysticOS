import { describe, expect, it } from "vitest";
import {
    KnowledgeInstitutionNetwork
} from "../KnowledgeInstitutionNetwork";

import type {
    KnowledgeInstitution
} from "../contracts/KnowledgeInstitutionContract";

describe(
    "MCK-125 Knowledge Institution Network",
    () => {

        const institutionA: KnowledgeInstitution = {
            institutionId: "INST-A",
            name: "Institution A",
            type: "ACADEMY",
            description: "Test institution A",
            knowledgeDomains: [
                "STRATEGY",
                "SCIENCE"
            ],
            status: "ACTIVE",
            createdAt: 1
        };

        const institutionB: KnowledgeInstitution = {
            institutionId: "INST-B",
            name: "Institution B",
            type: "ARCHIVE",
            description: "Test institution B",
            knowledgeDomains: [
                "HISTORY"
            ],
            status: "ACTIVE",
            createdAt: 1
        };

        it(
            "registers institutions",
            () => {

                const network =
                    new KnowledgeInstitutionNetwork();

                network.registerInstitution(
                    institutionA
                );

                expect(
                    network.findInstitution("INST-A")
                ).toEqual(institutionA);
            }
        );

        it(
            "creates agent membership",
            () => {

                const network =
                    new KnowledgeInstitutionNetwork();

                network.registerInstitution(
                    institutionA
                );

                network.addMembership({
                    membershipId: "MEM-1",
                    institutionId: "INST-A",
                    agentId: "AGENT-1",
                    role: "RESEARCHER",
                    joinedAt: 1,
                    active: true
                });

                expect(
                    network.membersOf("INST-A")
                ).toHaveLength(1);

                expect(
                    network.institutionsOfAgent("AGENT-1")
                ).toHaveLength(1);
            }
        );

        it(
            "connects institutions",
            () => {

                const network =
                    new KnowledgeInstitutionNetwork();

                network.registerInstitution(
                    institutionA
                );

                network.registerInstitution(
                    institutionB
                );

                network.connectInstitutions({
                    relationshipId: "REL-1",
                    sourceInstitutionId: "INST-A",
                    targetInstitutionId: "INST-B",
                    type: "COLLABORATES_WITH",
                    confidence: 0.9,
                    createdAt: 1
                });

                expect(
                    network.relationshipsOf("INST-A")
                ).toHaveLength(1);

                expect(
                    network.relationshipsOf("INST-B")
                ).toHaveLength(1);
            }
        );

        it(
            "rejects invalid confidence",
            () => {

                const network =
                    new KnowledgeInstitutionNetwork();

                network.registerInstitution(
                    institutionA
                );

                network.registerInstitution(
                    institutionB
                );

                expect(
                    () =>
                        network.connectInstitutions({
                            relationshipId: "REL-INVALID",
                            sourceInstitutionId: "INST-A",
                            targetInstitutionId: "INST-B",
                            type: "ASSOCIATED_WITH",
                            confidence: 2,
                            createdAt: 1
                        })
                ).toThrow();
            }
        );

        it(
            "reports network status",
            () => {

                const network =
                    new KnowledgeInstitutionNetwork();

                network.registerInstitution(
                    institutionA
                );

                network.registerInstitution(
                    institutionB
                );

                network.addMembership({
                    membershipId: "MEM-1",
                    institutionId: "INST-A",
                    agentId: "AGENT-1",
                    role: "RESEARCHER",
                    joinedAt: 1,
                    active: true
                });

                network.connectInstitutions({
                    relationshipId: "REL-1",
                    sourceInstitutionId: "INST-A",
                    targetInstitutionId: "INST-B",
                    type: "EXCHANGES_WITH",
                    confidence: 0.8,
                    createdAt: 1
                });

                const status =
                    network.status();

                expect(status.institutions)
                    .toBe(2);

                expect(status.activeInstitutions)
                    .toBe(2);

                expect(status.memberships)
                    .toBe(1);

                expect(status.relationships)
                    .toBe(1);

                expect(status.knowledgeDomains)
                    .toBe(3);

                expect(status.connectedInstitutions)
                    .toBe(2);
            }
        );
    }
);
