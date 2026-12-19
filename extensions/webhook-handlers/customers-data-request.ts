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
 * Payload structure for customers/data_request webhook
 * Shopify sends this when a customer requests their personal data (GDPR)
 */
export interface CustomerDataRequestPayload {
  shop_id: number;
  shop_url: string;
  shop_domain?: string;
  customer: {
    id: number;
    email: string;
    phone: string | null;
    created_at?: string;
    updated_at?: string;
  };
  orders_requested: Array<{
    id: number;
    created_at?: string;
    total_price?: string;
    currency?: string;
    line_items?: Array<{
      id: number;
      product_id?: number;
      variant_id?: number;
      title?: string;
      quantity?: number;
      price?: string;
      properties?: Array<Record<string, unknown>>;
    }>;
  }>;
}

/**
 * Customer data export structure for GDPR compliance
 */
interface CustomerDataExport {
  customer: {
    id: number;
    email: string;
    phone: string | null;
    createdAt?: string;
    updatedAt?: string;
  };
  orders: Array<{
    id: number;
    createdAt?: string;
    totalPrice?: string;
    currency?: string;
    items: Array<{
      id: number;
      productId?: number;
      variantId?: number;
      title?: string;
      quantity?: number;
      price?: string;
      customProperties?: Array<Record<string, unknown>>;
    }>;
  }>;
  metadata: {
    exportedAt: string;
    shopUrl: string;
    dataRetentionPeriod?: string;
  };
}

/**
 * Handles customer data export requests from Shopify (GDPR compliance)
 *
 * IMPORTANT: This webhook MUST complete within 30 days per Shopify requirements
 * - Collects all personal data stored about the customer
 * - Packages data in a machine-readable format (JSON)
 * - Can optionally send data via email to customer
 * - Returns 200 status to prevent Shopify retries
 * - HMAC verification is mandatory for security
 *
 * @param req - Express request with raw body for HMAC verification
 * @param res - Express response
 *
 * @see https://shopify.dev/docs/apps/build/privacy-law-compliance
 */
export async function handleCustomerDataRequest(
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
    const payload = req.body as CustomerDataRequestPayload;
    validatePayload(payload, ['shop_id', 'customer', 'orders_requested']);

    const shopUrl = extractShopUrl(payload);
    const { customer, orders_requested } = payload;

    logWebhookProcessing(
      'customers/data_request',
      shopUrl,
      `Starting data export for customer ${customer.id}`
    );

    // 3. Collect customer personal data from database
    // TODO: Implement actual database query when DB is connected
    // Example implementation:
    // const customerData = await db.customers.findUnique({
    //   where: {
    //     shopifyId: customer.id,
    //     shop: shopUrl,
    //   },
    //   include: {
    //     preferences: true,
    //     addresses: true,
    //     customFields: true,
    //   },
    // });

    console.log(`[GDPR] Collecting data for customer:`, {
      customerId: customer.id,
      email: customer.email,
      shop: shopUrl,
    });

    // 4. Collect order data
    // TODO: Implement actual database query
    // Example implementation:
    // const orderData = await db.orders.findMany({
    //   where: {
    //     customerId: customer.id,
    //     shop: shopUrl,
    //   },
    //   include: {
    //     lineItems: true,
    //     shippingAddress: true,
    //     billingAddress: true,
    //   },
    // });

    const ordersData = orders_requested.map((order) => ({
      id: order.id,
      createdAt: order.created_at,
      totalPrice: order.total_price,
      currency: order.currency,
      items: (order.line_items || []).map((item) => ({
        id: item.id,
        productId: item.product_id,
        variantId: item.variant_id,
        title: item.title,
        quantity: item.quantity,
        price: item.price,
        customProperties: item.properties,
      })),
    }));

    console.log(
      `[GDPR] Collected ${ordersData.length} orders for customer ${customer.id}`
    );

    // 5. Package data in GDPR-compliant format (JSON)
    const dataPackage: CustomerDataExport = {
      customer: {
        id: customer.id,
        email: customer.email,
        phone: customer.phone,
        createdAt: customer.created_at,
        updatedAt: customer.updated_at,
      },
      orders: ordersData,
      metadata: {
        exportedAt: new Date().toISOString(),
        shopUrl: shopUrl,
        dataRetentionPeriod: '30 days from export date',
      },
    };

    const jsonData = JSON.stringify(dataPackage, null, 2);
    const dataSizeKB = (Buffer.byteLength(jsonData, 'utf8') / 1024).toFixed(2);

    console.log(`[GDPR] Data package created:`, {
      customerId: customer.id,
      sizeKB: dataSizeKB,
      ordersIncluded: ordersData.length,
    });

    // 6. Optional: Send data via email to customer
    // This is recommended but not required by Shopify
    // TODO: Implement email sending (using nodemailer, SendGrid, etc.)
    /*
    if (customer.email && process.env.ENABLE_EMAIL_EXPORT === 'true') {
      try {
        await sendDataExportEmail(customer.email, jsonData, {
          customerId: customer.id,
          shopUrl: shopUrl,
        });
        console.log(`[GDPR] Data export emailed to ${customer.email}`);
      } catch (emailError) {
        console.error('[GDPR] Failed to send email:', emailError);
        // Don't fail the webhook if email fails
      }
    }
    */

    // 7. Store data package for customer download (optional)
    // TODO: Implement secure storage with expiration (30 days)
    // Example implementation:
    // const downloadUrl = await storeDataPackage(customer.id, jsonData, {
    //   expiresIn: '30d',
    // });

    // 8. Log completion (GDPR compliance proof)
    const completedAt = new Date();
    const processingTime = Date.now() - startTime;

    console.log(`[GDPR] Customer data request completed:`, {
      customerId: customer.id,
      email: customer.email,
      shop: shopUrl,
      completedAt: completedAt.toISOString(),
      processingTime: `${processingTime}ms`,
      dataSize: dataSizeKB + 'KB',
    });

    // 9. Always return 200 to prevent Shopify from retrying
    res.status(200).json(
      successResponse('Customer data request processed', {
        customerId: customer.id,
        completedAt: completedAt.toISOString(),
        ordersIncluded: ordersData.length,
        dataSizeKB: dataSizeKB,
        processingTime: `${processingTime}ms`,
        // downloadUrl: downloadUrl, // If implemented
      })
    );
  } catch (error) {
    // Log error but still return 200 to prevent Shopify retries
    console.error('[GDPR] Error in customers/data_request webhook:', error);

    const { status, body } = handleWebhookError(error);

    // For GDPR webhooks, we still want to return 200 even on errors
    // to prevent Shopify from retrying (we'll handle manually)
    res.status(200).json(body);
  }
}

/**
 * Example email sending function (not implemented)
 * Sends customer data export via email
 *
 * @param email - Customer email address
 * @param jsonData - JSON string of customer data
 * @param metadata - Additional metadata
 */
async function sendDataExportEmail(
  email: string,
  jsonData: string,
  metadata: { customerId: number; shopUrl: string }
): Promise<void> {
  // TODO: Implement using your email service
  // Example with nodemailer:
  /*
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Your Personal Data Export',
    text: 'Please find your personal data export attached.',
    attachments: [
      {
        filename: `customer-data-${metadata.customerId}.json`,
        content: jsonData,
        contentType: 'application/json',
      },
    ],
  });
  */

  throw new Error('Email sending not implemented yet');
}

export default handleCustomerDataRequest;
