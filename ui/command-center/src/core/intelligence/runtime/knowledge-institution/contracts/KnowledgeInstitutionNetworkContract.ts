import type { KnowledgeInstitution } from "./KnowledgeInstitutionContract";
import type { KnowledgeInstitutionMembership } from "./KnowledgeInstitutionMembershipContract";
import type { KnowledgeInstitutionRelationship } from "./KnowledgeInstitutionRelationshipContract";

export interface KnowledgeInstitutionNetworkStatus {
    institutions: number;
    activeInstitutions: number;
    memberships: number;
    relationships: number;
    knowledgeDomains: number;
    connectedInstitutions: number;
    timestamp: number;
}

export interface KnowledgeInstitutionNetworkContract {
    registerInstitution(
        institution: KnowledgeInstitution
    ): KnowledgeInstitution;

    findInstitution(
        institutionId: string
    ): KnowledgeInstitution | undefined;

    removeInstitution(
        institutionId: string
    ): boolean;

    addMembership(
        membership: KnowledgeInstitutionMembership
    ): KnowledgeInstitutionMembership;

    removeMembership(
        membershipId: string
    ): boolean;

    membersOf(
        institutionId: string
    ): KnowledgeInstitutionMembership[];

    institutionsOfAgent(
        agentId: string
    ): KnowledgeInstitution[];

    connectInstitutions(
        relationship: KnowledgeInstitutionRelationship
    ): KnowledgeInstitutionRelationship;

    findRelationship(
        relationshipId: string
    ): KnowledgeInstitutionRelationship | undefined;

    relationshipsOf(
        institutionId: string
    ): KnowledgeInstitutionRelationship[];

    institutions(): KnowledgeInstitution[];

    status(): KnowledgeInstitutionNetworkStatus;
}
