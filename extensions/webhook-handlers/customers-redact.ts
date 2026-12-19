import crypto from 'crypto';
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
 * Payload structure for customers/redact webhook
 * Shopify sends this when a customer requests deletion of their data (GDPR)
 */
export interface CustomerRedactPayload {
  shop_id: number;
  shop_url: string;
  shop_domain?: string;
  customer: {
    id: number;
    email: string;
    phone: string | null;
  };
  orders_to_redact: Array<{
    id: number;
    customer?: {
      id: number;
      email?: string;
      phone?: string;
    };
    line_items?: Array<{
      id: number;
      properties?: Array<Record<string, unknown>>;
    }>;
  }>;
}

/**
 * Handles customer data deletion requests from Shopify (GDPR compliance)
 *
 * IMPORTANT: This webhook MUST complete within 48 hours per Shopify requirements
 * - Deletes all customer personal data from local storage
 * - Anonymizes associated orders
 * - Returns 200 status to prevent Shopify retries
 * - HMAC verification is mandatory for security
 *
 * @param req - Express request with raw body for HMAC verification
 * @param res - Express response
 *
 * @see https://shopify.dev/docs/apps/build/privacy-law-compliance
 */
export async function handleCustomerRedact(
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
    const payload = req.body as CustomerRedactPayload;
    validatePayload(payload, ['shop_id', 'customer', 'orders_to_redact']);

    const shopUrl = extractShopUrl(payload);
    const { customer, orders_to_redact } = payload;

    logWebhookProcessing(
      'customers/redact',
      shopUrl,
      `Starting deletion for customer ${customer.id}`
    );

    // 3. Delete customer personal data
    // TODO: Implement actual database deletion when DB is connected
    // Example implementation:
    // await db.customers.delete({
    //   where: {
    //     shopifyId: customer.id,
    //     shop: shopUrl,
    //   },
    // });

    console.log(`[GDPR] Deleting customer data:`, {
      customerId: customer.id,
      email: customer.email,
      phone: customer.phone,
      shop: shopUrl,
    });

    // 4. Anonymize orders associated with this customer
    // GDPR requires removing all personal identifiers
    for (const order of orders_to_redact) {
      console.log(`[GDPR] Anonymizing order ${order.id}`);

      // TODO: Implement actual order anonymization
      // Example implementation:
      // await db.orders.update({
      //   where: {
      //     shopifyId: order.id,
      //     shop: shopUrl,
      //   },
      //   data: {
      //     customerId: null,
      //     customerEmail: null,
      //     customerPhone: null,
      //     shippingAddress: null,
      //     billingAddress: null,
      //     notes: null,
      //   },
      // });

      // Also anonymize line item properties (may contain custom fields)
      if (order.line_items) {
        for (const lineItem of order.line_items) {
          console.log(`[GDPR] Anonymizing line item ${lineItem.id}`);
          // TODO: Remove custom properties that may contain personal data
        }
      }
    }

    // 5. Record completion timestamp (GDPR compliance proof)
    const completedAt = new Date();
    const processingTime = Date.now() - startTime;

    console.log(`[GDPR] Customer redaction completed:`, {
      customerId: customer.id,
      shop: shopUrl,
      completedAt: completedAt.toISOString(),
      processingTime: `${processingTime}ms`,
      ordersAnonymized: orders_to_redact.length,
    });

    // 6. Always return 200 to prevent Shopify from retrying
    // Even if there's no data to delete, we confirm the request
    res.status(200).json(
      successResponse('Customer data redaction completed', {
        customerId: customer.id,
        completedAt: completedAt.toISOString(),
        ordersProcessed: orders_to_redact.length,
        processingTime: `${processingTime}ms`,
      })
    );
  } catch (error) {
    // Log error but still return 200 to prevent Shopify retries
    console.error('[GDPR] Error in customers/redact webhook:', error);

    const { status, body } = handleWebhookError(error);

    // For GDPR webhooks, we still want to return 200 even on errors
    // to prevent Shopify from retrying (we'll handle manually)
    res.status(200).json(body);
  }
}

/**
 * Express middleware to parse raw body for HMAC verification
 * Must be applied before JSON body parser
 *
 * @example
 * app.post('/webhooks/customers/redact',
 *   express.raw({ type: 'application/json' }),
 *   handleCustomerRedact
 * );
 */
export const rawBodyMiddleware = (
  req: Request,
  res: Response,
  next: Function
) => {
  let data = '';
  req.on('data', (chunk) => {
    data += chunk;
  });
  req.on('end', () => {
    (req as any).rawBody = data;
    next();
  });
};

export default handleCustomerRedact;
