/**
 * Standard webhook response format
 */
export interface WebhookResponse {
  status: 'success' | 'error';
  message: string;
  timestamp?: string;
  data?: Record<string, unknown>;
}

/**
 * Creates a success response for webhook handlers
 *
 * @param message - Success message
 * @param data - Optional additional data
 * @returns Standardized success response
 *
 * @example
 * res.status(200).json(successResponse('Customer data redacted'));
 */
export const successResponse = (
  message: string,
  data?: Record<string, unknown>
): WebhookResponse => ({
  status: 'success',
  message,
  timestamp: new Date().toISOString(),
  ...(data && { data }),
});

/**
 * Creates an error response for webhook handlers
 *
 * @param message - Error message
 * @param data - Optional error details
 * @returns Standardized error response
 *
 * @example
 * res.status(200).json(errorResponse('Invalid payload'));
 */
export const errorResponse = (
  message: string,
  data?: Record<string, unknown>
): WebhookResponse => ({
  status: 'error',
  message,
  timestamp: new Date().toISOString(),
  ...(data && { data }),
});

/**
 * Logs webhook processing details
 *
 * @param webhookType - Type of webhook (e.g., 'customers/redact')
 * @param shopUrl - Shop URL from payload
 * @param action - Action taken
 */
export const logWebhookProcessing = (
  webhookType: string,
  shopUrl: string,
  action: string
): void => {
  console.log(
    `[Webhook] ${webhookType} | Shop: ${shopUrl} | Action: ${action} | Time: ${new Date().toISOString()}`
  );
};

export default { successResponse, errorResponse, logWebhookProcessing };
