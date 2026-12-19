import crypto from 'crypto';

/**
 * Verifies HMAC signature from Shopify webhook
 *
 * @param payload - Raw request body (string or Buffer)
 * @param hmacHeader - HMAC signature from X-Shopify-Hmac-Sha256 header
 * @param secret - Shopify API secret key
 * @returns true if signature is valid, false otherwise
 *
 * @example
 * const isValid = verifyHmacSignature(
 *   req.body,
 *   req.headers['x-shopify-hmac-sha256'],
 *   process.env.SHOPIFY_API_SECRET
 * );
 */
export function verifyHmacSignature(
  payload: string | Buffer,
  hmacHeader: string,
  secret: string
): boolean {
  if (!hmacHeader || !secret) {
    console.error('HMAC validation failed: missing header or secret');
    return false;
  }

  try {
    const hmac = crypto
      .createHmac('sha256', secret)
      .update(payload, 'utf-8')
      .digest('base64');

    return hmac === hmacHeader;
  } catch (error) {
    console.error('HMAC validation error:', error);
    return false;
  }
}

/**
 * Generates HMAC signature for testing purposes
 *
 * @param payload - Data to sign
 * @param secret - Secret key
 * @returns Base64-encoded HMAC signature
 *
 * @example
 * const signature = generateHmacSignature(
 *   JSON.stringify(webhookData),
 *   process.env.SHOPIFY_API_SECRET
 * );
 */
export function generateHmacSignature(
  payload: string,
  secret: string
): string {
  return crypto
    .createHmac('sha256', secret)
    .update(payload, 'utf-8')
    .digest('base64');
}

export default { verifyHmacSignature, generateHmacSignature };
