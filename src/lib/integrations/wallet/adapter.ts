export interface WalletIntegrationStatus {
  appleWalletConfigured: boolean;
  googleWalletConfigured: boolean;
}

export function getWalletIntegrationStatus(): WalletIntegrationStatus {
  return {
    appleWalletConfigured: Boolean(
      process.env.APPLE_PASS_TYPE_ID && process.env.APPLE_PASS_CERT_BASE64
    ),
    googleWalletConfigured: Boolean(
      process.env.GOOGLE_WALLET_ISSUER_ID && process.env.GOOGLE_WALLET_SERVICE_ACCOUNT_JSON
    ),
  };
}
