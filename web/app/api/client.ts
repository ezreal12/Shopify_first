interface GraphQLResponse<T> {
  data?: T;
  errors?: GraphQLError[];
}

interface GraphQLError {
  message: string;
  locations?: Array<{ line: number; column: number }>;
  path?: string[];
  extensions?: Record<string, any>;
}

export interface AppError {
  code: 'GRAPHQL_ERROR' | 'NETWORK_ERROR' | 'TIMEOUT_ERROR' | 'UNKNOWN_ERROR';
  message: string;
  statusCode: number;
  context?: Record<string, any>;
}

interface GraphQLRequestOptions {
  query: string;
  variables?: Record<string, any>;
  retries?: number;
  timeout?: number;
}

class GraphQLClient {
  private accessToken: string;
  private endpoint: string;
  private defaultTimeout: number = 5000;
  private maxRetries: number = 3;

  constructor(accessToken: string, shop: string, apiVersion: string = '2025-01') {
    this.accessToken = accessToken;
    this.endpoint = `https://${shop}/admin/api/${apiVersion}/graphql.json`;
  }

  async query<T>(
    query: string,
    variables?: Record<string, any>,
    options?: { retries?: number; timeout?: number }
  ): Promise<T> {
    const retries = options?.retries ?? this.maxRetries;
    const timeout = options?.timeout ?? this.defaultTimeout;

    return this.executeRequest<T>({ query, variables, retries, timeout });
  }

  async mutate<T>(
    mutation: string,
    variables?: Record<string, any>,
    options?: { retries?: number; timeout?: number }
  ): Promise<T> {
    return this.query<T>(mutation, variables, options);
  }

  private async executeRequest<T>(options: GraphQLRequestOptions): Promise<T> {
    const { query, variables, retries = this.maxRetries, timeout = this.defaultTimeout } = options;
    let lastError: AppError | null = null;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(this.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Access-Token': this.accessToken,
          },
          body: JSON.stringify({ query, variables }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw this.createNetworkError(response.status, response.statusText);
        }

        const result: GraphQLResponse<T> = await response.json();

        if (result.errors && result.errors.length > 0) {
          throw this.transformGraphQLErrors(result.errors);
        }

        if (!result.data) {
          throw this.createAppError(
            'GRAPHQL_ERROR',
            'No data returned from GraphQL query',
            500
          );
        }

        return result.data;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          lastError = this.createAppError(
            'TIMEOUT_ERROR',
            `Request timed out after ${timeout}ms`,
            408,
            { attempt: attempt + 1, query: query.substring(0, 100) }
          );
        } else if (this.isAppError(error)) {
          lastError = error;

          if (error.code === 'GRAPHQL_ERROR') {
            throw error;
          }
        } else if (error instanceof Error) {
          lastError = this.createAppError(
            'NETWORK_ERROR',
            error.message,
            500,
            { attempt: attempt + 1 }
          );
        } else {
          lastError = this.createAppError(
            'UNKNOWN_ERROR',
            'An unknown error occurred',
            500,
            { attempt: attempt + 1 }
          );
        }

        if (attempt < retries) {
          await this.delay(Math.pow(2, attempt) * 1000);
          continue;
        }
      }
    }

    throw lastError || this.createAppError('UNKNOWN_ERROR', 'Request failed', 500);
  }

  private transformGraphQLErrors(errors: GraphQLError[]): AppError {
    const primaryError = errors[0];
    const errorMessage = errors.map(e => e.message).join('; ');

    return this.createAppError(
      'GRAPHQL_ERROR',
      errorMessage,
      400,
      {
        graphqlErrors: errors,
        locations: primaryError.locations,
        path: primaryError.path,
        extensions: primaryError.extensions,
      }
    );
  }

  private createNetworkError(status: number, statusText: string): AppError {
    return this.createAppError(
      'NETWORK_ERROR',
      `HTTP ${status}: ${statusText}`,
      status
    );
  }

  private createAppError(
    code: AppError['code'],
    message: string,
    statusCode: number,
    context?: Record<string, any>
  ): AppError {
    return { code, message, statusCode, context };
  }

  private isAppError(error: unknown): error is AppError {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      'message' in error &&
      'statusCode' in error
    );
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  updateAccessToken(newToken: string): void {
    this.accessToken = newToken;
  }

  updateShop(shop: string, apiVersion: string = '2025-01'): void {
    this.endpoint = `https://${shop}/admin/api/${apiVersion}/graphql.json`;
  }
}

let clientInstance: GraphQLClient | null = null;

export function createGraphQLClient(
  accessToken: string,
  shop: string,
  apiVersion?: string
): GraphQLClient {
  clientInstance = new GraphQLClient(accessToken, shop, apiVersion);
  return clientInstance;
}

export function getGraphQLClient(): GraphQLClient {
  if (!clientInstance) {
    throw new Error(
      'GraphQL client not initialized. Call createGraphQLClient first.'
    );
  }
  return clientInstance;
}

export { GraphQLClient };
