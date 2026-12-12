export const OWNER_IMMUTABLE_CONFIG = Object.freeze({
  owner: 'Usman',
  protectedDomains: Object.freeze([
    'nexora-umber-nu-16.vercel.app',
  ]),
  protectedLegalAndMonetizationPaths: Object.freeze([
    '/ads.txt',
    '/privacy',
    '/terms',
  ]),
  protectedEnvKeys: Object.freeze([
    'SUPABASE_SERVICE_ROLE_KEY',
    'GROQ_API_KEY',
    'GOOGLE_AI_API_KEY',
    'CRON_SECRET',
  ]),
  agentPermissions: Object.freeze({
    canModifyDomain: false,
    canModifyLegalPages: false,
    canModifyAuthOrBilling: false,
    canModifyOwnerSecurityRules: false,
    canAddThreatSignatures: true,
    canBlockMaliciousPayloads: true,
  }),
});

export function verifyOwnerBoundaries() {
  return {
    locked: true,
    owner: OWNER_IMMUTABLE_CONFIG.owner,
    immutableGuarantees: {
      domainLocked: !OWNER_IMMUTABLE_CONFIG.agentPermissions.canModifyDomain,
      legalPagesLocked: !OWNER_IMMUTABLE_CONFIG.agentPermissions.canModifyLegalPages,
      ownerRulesLocked: !OWNER_IMMUTABLE_CONFIG.agentPermissions.canModifyOwnerSecurityRules,
      billingAndAuthLocked: !OWNER_IMMUTABLE_CONFIG.agentPermissions.canModifyAuthOrBilling,
    },
  };
}