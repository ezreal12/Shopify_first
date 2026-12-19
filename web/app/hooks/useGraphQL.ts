import { useCallback, useEffect, useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

interface UseGraphQLOptions {
  cacheTime?: number;
  skip?: boolean;
  refetchOnMount?: boolean;
}

interface UseGraphQLResult<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const cache = new Map<string, CacheEntry<any>>();

const DEFAULT_CACHE_TIME = 5 * 60 * 1000;
const DEFAULT_API_VERSION = '2025-01';

interface GraphQLError {
  message: string;
  extensions?: {
    code?: string;
    [key: string]: any;
  };
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: GraphQLError[];
}

export function useGraphQL<T = any>(
  query: string,
  variables?: Record<string, any>,
  options?: UseGraphQLOptions
): UseGraphQLResult<T> {
  const { accessToken, user } = useAuth();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!options?.skip);
  const [error, setError] = useState<Error | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const cacheKey = `${query}_${JSON.stringify(variables)}`;
  const cacheTime = options?.cacheTime ?? DEFAULT_CACHE_TIME;

  const fetchData = useCallback(async () => {
    if (!accessToken || !user?.shop || options?.skip) {
      setLoading(false);
      return;
    }

    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < cacheTime) {
      setData(cached.data);
      setLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);

      const response = await fetch(
        `https://${user.shop}/admin/api/${DEFAULT_API_VERSION}/graphql.json`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Access-Token': accessToken,
          },
          body: JSON.stringify({ query, variables }),
          signal: abortControllerRef.current.signal,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: GraphQLResponse<T> = await response.json();

      if (result.errors && result.errors.length > 0) {
        const errorMessage = result.errors[0]?.message || 'GraphQL error';
        throw new Error(errorMessage);
      }

      if (!result.data) {
        throw new Error('No data returned from GraphQL');
      }

      setData(result.data);
      cache.set(cacheKey, { data: result.data, timestamp: Date.now() });
      setError(null);
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }

      const errorObj = err instanceof Error ? err : new Error('Unknown error');
      setError(errorObj);
      setData(null);
      console.error('GraphQL query error:', errorObj);
    } finally {
      setLoading(false);
    }
  }, [query, variables, accessToken, user, cacheKey, cacheTime, options?.skip]);

  useEffect(() => {
    if (options?.refetchOnMount !== false) {
      fetchData();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchData, options?.refetchOnMount]);

  return { data, loading, error, refetch: fetchData };
}

export function clearGraphQLCache(): void {
  cache.clear();
}

export function clearGraphQLCacheByKey(key: string): void {
  const keysToDelete: string[] = [];
  cache.forEach((_, cacheKey) => {
    if (cacheKey.includes(key)) {
      keysToDelete.push(cacheKey);
    }
  });
  keysToDelete.forEach((k) => cache.delete(k));
}

export type { UseGraphQLOptions, UseGraphQLResult };
