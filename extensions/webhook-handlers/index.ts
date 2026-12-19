/**
 * GDPR Webhook Handlers for Shopify App
 *
 * This module implements the three mandatory GDPR webhooks required by Shopify:
 * 1. customers/redact - Delete customer data (48-hour deadline)
 * 2. shop/redact - Delete all shop data when app is uninstalled (48-hour deadline)
 * 3. customers/data_request - Export customer data (30-day deadline)
 *
 * All handlers include:
 * - HMAC signature verification for security
 * - Comprehensive error handling
 * - Logging for compliance audit trails
 * - 200 responses to prevent Shopify retries
 *
 * @see https://shopify.dev/docs/apps/build/privacy-law-compliance
 */

// Main webhook handlers
export { default as handleCustomerRedact } from './customers-redact';
export { default as handleShopRedact } from './shop-redact';
export { default as handleCustomerDataRequest } from './customers-data-request';

// Type exports
export type { CustomerRedactPayload } from './customers-redact';
export type { ShopRedactPayload } from './shop-redact';
export type { CustomerDataRequestPayload } from './customers-data-request';

// Utility exports
export { verifyHmacSignature, generateHmacSignature } from './utils/hmac';
export { successResponse, errorResponse, logWebhookProcessing } from './utils/response';
export {
  WebhookError,
  WebhookErrorCode,
  handleWebhookError,
  validatePayload,
  extractShopUrl,
} from './utils/error-handler';

// Common types
export interface WebhookResponse {
  status: 'success' | 'error';
  message: string;
  timestamp?: string;
  data?: Record<string, unknown>;
}

/**
 * Express middleware setup example:
 *
 * @example
 * import express from 'express';
 * import {
 *   handleCustomerRedact,
 *   handleShopRedact,
 *   handleCustomerDataRequest,
 * } from './extensions/webhook-handlers';
 *
 * const app = express();
 *
 * // Important: Parse raw body for HMAC verification
 * app.use(express.raw({ type: 'application/json' }));
 *
 * // Register GDPR webhook endpoints
 * app.post('/webhooks/customers/redact', handleCustomerRedact);
 * app.post('/webhooks/shop/redact', handleShopRedact);
 * app.post('/webhooks/customers/data_request', handleCustomerDataRequest);
 *
 * app.listen(3000);
 */

/**
 * Environment variables required:
 * - SHOPIFY_API_SECRET: Your Shopify API secret for HMAC verification
 *
 * Optional:
 * - ENABLE_EMAIL_EXPORT: Set to 'true' to email data exports to customers
 * - SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS: Email configuration
 */

export default {
  handleCustomerRedact,
  handleShopRedact,
  handleCustomerDataRequest,
};
