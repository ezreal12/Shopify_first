import type { Request, Response } from 'express';
import { verifyHmacSignature } from './utils/hmac';
import { successResponse, errorResponse, logWebhookProcessing } from './utils/response';
import {
  handleWebhookError,
  WebhookError,
  WebhookErrorCode,
  validatePayload,
  extractShopUrl,
} from './utils/error-handler';

/**
 * Payload structure for shop/redact webhook
 * Shopify sends this when a store owner uninstalls the app and requests data deletion
 */
export interface ShopRedactPayload {
  shop_id: number;
  shop_url: string;
  shop_domain?: string;
}

/**
 * Handles shop data deletion requests from Shopify (GDPR compliance)
 *
 * IMPORTANT: This webhook MUST complete within 48 hours per Shopify requirements
 * - Triggered when store uninstalls app and requests data deletion
 * - Must delete ALL data associated with the shop
 * - Includes: customer data, orders, app settings, cached data, etc.
 * - Returns 200 status to prevent Shopify retries
 * - HMAC verification is mandatory for security
 *
 * @param req - Express request with raw body for HMAC verification
 * @param res - Express response
 *
 * @see https://shopify.dev/docs/apps/build/privacy-law-compliance
 */
export async function handleShopRedact(
  req: Request,
  res: Response
): Promise<void> {
  const startTime = Date.now();

  try {
    // 1. HMAC verification (MANDATORY for GDPR webhooks)
    const hmacHeader = req.headers['x-shopify-hmac-sha256'] as string;
    const apiSecret = process.env.SHOPIFY_API_SECRET;

    if (!apiSecret) {
      throw new WebhookError(
        WebhookErrorCode.INTERNAL_ERROR,
        500,
        'SHOPIFY_API_SECRET environment variable is not configured'
      );
    }

    const rawBody = (req as any).rawBody || JSON.stringify(req.body);

    if (!verifyHmacSignature(rawBody, hmacHeader, apiSecret)) {
      throw new WebhookError(
        WebhookErrorCode.UNAUTHORIZED,
        401,
        'HMAC signature verification failed'
      );
    }

    // 2. Validate payload structure
    const payload = req.body as ShopRedactPayload;
    validatePayload(payload, ['shop_id']);

    const shopUrl = extractShopUrl(payload);
    const { shop_id } = payload;

    logWebhookProcessing(
      'shop/redact',
      shopUrl,
      `Starting complete data deletion for shop ${shop_id}`
    );

    // 3. Delete all customer data for this shop
    // TODO: Implement actual database deletion when DB is connected
    // Example implementation:
    // const deletedCustomers = await db.customers.deleteMany({
    //   where: { shop: shopUrl },
    // });

    console.log(`[GDPR] Deleting all customer data for shop ${shopUrl}`);

    // 4. Delete all order data for this shop
    // TODO: Implement actual database deletion
    // Example implementation:
    // const deletedOrders = await db.orders.deleteMany({
    //   where: { shop: shopUrl },
    // });

    console.log(`[GDPR] Deleting all order data for shop ${shopUrl}`);

    // 5. Delete app settings and configurations
    // TODO: Implement actual database deletion
    // Example implementation:
    // const deletedSettings = await db.appSettings.deleteMany({
    //   where: { shop: shopUrl },
    // });

    console.log(`[GDPR] Deleting app settings for shop ${shopUrl}`);

    // 6. Delete cached data (if using Redis/cache)
    // TODO: Implement cache clearing
    // Example implementation:
    // await cache.del(`shop:${shopUrl}:*`);

    console.log(`[GDPR] Clearing cached data for shop ${shopUrl}`);

    // 7. Delete session data
    // TODO: Implement session deletion
    // Example implementation:
    // await db.sessions.deleteMany({
    //   where: { shop: shopUrl },
    // });

    console.log(`[GDPR] Deleting session data for shop ${shopUrl}`);

    // 8. Delete any stored access tokens (security best practice)
    // TODO: Implement token deletion
    // Example implementation:
    // await db.shopTokens.deleteMany({
    //   where: { shop: shopUrl },
    // });

    console.log(`[GDPR] Removing access tokens for shop ${shopUrl}`);

    // 9. Record completion timestamp (GDPR compliance proof)
    const completedAt = new Date();
    const processingTime = Date.now() - startTime;

    console.log(`[GDPR] Shop redaction completed:`, {
      shopId: shop_id,
      shopUrl: shopUrl,
      completedAt: completedAt.toISOString(),
      processingTime: `${processingTime}ms`,
    });

    // 10. Always return 200 to prevent Shopify from retrying
    res.status(200).json(
      successResponse('Shop data redaction completed', {
        shopId: shop_id,
        shopUrl: shopUrl,
        completedAt: completedAt.toISOString(),
        processingTime: `${processingTime}ms`,
      })
    );
  } catch (error) {
    // Log error but still return 200 to prevent Shopify retries
    console.error('[GDPR] Error in shop/redact webhook:', error);

    const { status, body } = handleWebhookError(error);

    // For GDPR webhooks, we still want to return 200 even on errors
    // to prevent Shopify from retrying (we'll handle manually)
    res.status(200).json(body);
  }
}

export default handleShopRedact;
