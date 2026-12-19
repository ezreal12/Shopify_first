/**
 * Custom error class for webhook processing
 */
export class WebhookError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'WebhookError';
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Common webhook error codes
 */
export enum WebhookErrorCode {
  UNAUTHORIZED = 'UNAUTHORIZED',
  INVALID_PAYLOAD = 'INVALID_PAYLOAD',
  PROCESSING_FAILED = 'PROCESSING_FAILED',
  DATABASE_ERROR = 'DATABASE_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

/**
 * Handles webhook errors and returns appropriate response
 *
 * @param error - Error object
 * @returns Response object with status code and body
 *
 * @example
 * try {
 *   // webhook processing
 * } catch (error) {
 *   const { status, body } = handleWebhookError(error);
 *   res.status(status).json(body);
 * }
 */
export const handleWebhookError = (error: unknown) => {
  if (error instanceof WebhookError) {
    console.error(
      `WebhookError [${error.code}]:`,
      error.message,
      error.details || ''
    );

    return {
      status: error.statusCode,
      body: {
        status: 'error',
        error: error.code,
        message: error.message,
        timestamp: new Date().toISOString(),
        ...(error.details && { details: error.details }),
      },
    };
  }

  if (error instanceof Error) {
    console.error('Unexpected error in webhook:', error.message, error.stack);
  } else {
    console.error('Unknown error in webhook:', error);
  }

  return {
    status: 200,
    body: {
      status: 'error',
      error: WebhookErrorCode.INTERNAL_ERROR,
      message: 'An unexpected error occurred while processing the webhook',
      timestamp: new Date().toISOString(),
    },
  };
};

/**
 * Validates required fields in webhook payload
 *
 * @param payload - Webhook payload object
 * @param requiredFields - Array of required field names
 * @throws WebhookError if validation fails
 *
 * @example
 * validatePayload(payload, ['shop_id', 'shop_url', 'customer']);
 */
export const validatePayload = (
  payload: Record<string, unknown>,
  requiredFields: string[]
): void => {
  const missingFields = requiredFields.filter(
    (field) => !(field in payload) || payload[field] === undefined
  );

  if (missingFields.length > 0) {
    throw new WebhookError(
      WebhookErrorCode.INVALID_PAYLOAD,
      400,
      'Missing required fields in payload',
      { missingFields }
    );
  }
};

/**
 * Safely extracts shop URL from payload
 *
 * @param payload - Webhook payload
 * @returns Shop URL
 * @throws WebhookError if shop_url is missing
 */
export const extractShopUrl = (
  payload: Record<string, unknown>
): string => {
  const shopUrl = payload.shop_url || payload.shop_domain;

  if (typeof shopUrl !== 'string' || !shopUrl) {
    throw new WebhookError(
      WebhookErrorCode.INVALID_PAYLOAD,
      400,
      'Missing or invalid shop_url in payload'
    );
  }

  return shopUrl;
};

export default {
  WebhookError,
  WebhookErrorCode,
  handleWebhookError,
  validatePayload,
  extractShopUrl,
};
