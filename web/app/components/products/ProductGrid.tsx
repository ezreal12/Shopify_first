import React, { useState, useCallback } from 'react';
import {
  Card,
  ResourceList,
  ResourceItem,
  Button,
  Pagination,
  Filters,
  ChoiceList,
  Badge,
  Thumbnail,
  Stack,
  TextStyle,
  EmptyState,
} from '@shopify/polaris';
import { useGraphQL } from '../../hooks/useGraphQL';
import { GET_PRODUCTS } from '../../api/queries/products';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { ErrorBoundary } from '../shared/ErrorBoundary';

interface Product {
  id: string;
  title: string;
  status: string;
  vendor?: string;
  productType?: string;
  totalInventory?: number;
  images?: {
    edges: Array<{
      node: {
        url: string;
        altText?: string;
      };
    }>;
  };
  variants?: {
    edges: Array<{
      node: {
        price: string;
      };
    }>;
  };
}

interface ProductGridProps {
  onProductSelect?: (productId: string) => void;
  showFilters?: boolean;
  pageSize?: number;
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  onProductSelect,
  showFilters = true,
  pageSize = 25,
}) => {
  const [cursor, setCursor] = useState<string | undefined>();
  const [queryValue, setQueryValue] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const { data, loading, error, refetch } = useGraphQL<{
    products: {
      edges: Array<{ node: Product; cursor: string }>;
      pageInfo: {
        hasNextPage: boolean;
        hasPreviousPage: boolean;
        startCursor: string;
        endCursor: string;
      };
    };
  }>(GET_PRODUCTS, {
    first: pageSize,
    after: cursor,
    query: buildQuery(queryValue, statusFilter),
  });

  const handleQueryValueRemove = useCallback(() => {
    setQueryValue('');
  }, []);

  const handleStatusFilterChange = useCallback((value: string[]) => {
    setStatusFilter(value);
  }, []);

  const handleQueryValueChange = useCallback((value: string) => {
    setQueryValue(value);
  }, []);

  const handleFiltersClearAll = useCallback(() => {
    setQueryValue('');
    setStatusFilter([]);
  }, []);

  const handleNextPage = useCallback(() => {
    if (data?.products?.pageInfo?.hasNextPage) {
      setCursor(data.products.pageInfo.endCursor);
    }
  }, [data]);

  const handlePreviousPage = useCallback(() => {
    if (data?.products?.pageInfo?.hasPreviousPage) {
      setCursor(data.products.pageInfo.startCursor);
    }
  }, [data]);

  if (loading && !data) {
    return <LoadingSpinner message="Loading products..." />;
  }

  if (error) {
    return (
      <Card>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
          <p>Error loading products: {error.message}</p>
          <Button onClick={() => refetch()}>Retry</Button>
        </div>
      </Card>
    );
  }

  const products = data?.products?.edges || [];
  const pageInfo = data?.products?.pageInfo;

  if (products.length === 0 && !queryValue && statusFilter.length === 0) {
    return (
      <Card>
        <EmptyState
          heading="No products found"
          image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
        >
          <p>Start by adding your first product to your store.</p>
        </EmptyState>
      </Card>
    );
  }

  const filters = showFilters
    ? [
        {
          key: 'status',
          label: 'Status',
          filter: (
            <ChoiceList
              title="Product status"
              titleHidden
              choices={[
                { label: 'Active', value: 'ACTIVE' },
                { label: 'Draft', value: 'DRAFT' },
                { label: 'Archived', value: 'ARCHIVED' },
              ]}
              selected={statusFilter}
              onChange={handleStatusFilterChange}
              allowMultiple
            />
          ),
          shortcut: true,
        },
      ]
    : [];

  const appliedFilters = [];
  if (statusFilter.length > 0) {
    appliedFilters.push({
      key: 'status',
      label: `Status: ${statusFilter.join(', ')}`,
      onRemove: () => setStatusFilter([]),
    });
  }

  const filterControl = showFilters ? (
    <Filters
      queryValue={queryValue}
      filters={filters}
      appliedFilters={appliedFilters}
      onQueryChange={handleQueryValueChange}
      onQueryClear={handleQueryValueRemove}
      onClearAll={handleFiltersClearAll}
      queryPlaceholder="Search products..."
    />
  ) : undefined;

  const resourceName = {
    singular: 'product',
    plural: 'products',
  };

  return (
    <ErrorBoundary>
      <Card>
        <ResourceList
          resourceName={resourceName}
          items={products.map((p) => p.node)}
          selectedItems={selectedItems}
          onSelectionChange={setSelectedItems}
          filterControl={filterControl}
          loading={loading}
          renderItem={(item: Product) => {
            const { id, title, status, vendor, images, variants } = item;
            const media = images?.edges?.[0]?.node?.url;
            const price = variants?.edges?.[0]?.node?.price;

            return (
              <ResourceItem
                id={id}
                onClick={() => onProductSelect?.(id)}
                media={
                  media ? (
                    <Thumbnail source={media} alt={title} size="small" />
                  ) : undefined
                }
                accessibilityLabel={`View details for ${title}`}
              >
                <Stack>
                  <Stack.Item fill>
                    <h3>
                      <TextStyle variation="strong">{title}</TextStyle>
                    </h3>
                    {vendor && <TextStyle variation="subdued">{vendor}</TextStyle>}
                  </Stack.Item>
                  <Stack.Item>
                    <Stack spacing="tight" alignment="center">
                      {price && <TextStyle variation="strong">${price}</TextStyle>}
                      <Badge status={getStatusBadge(status)}>{status}</Badge>
                    </Stack>
                  </Stack.Item>
                </Stack>
              </ResourceItem>
            );
          }}
        />

        {pageInfo && (pageInfo.hasNextPage || pageInfo.hasPreviousPage) && (
          <div style={{ padding: '1rem', textAlign: 'center' }}>
            <Pagination
              hasPrevious={pageInfo.hasPreviousPage}
              onPrevious={handlePreviousPage}
              hasNext={pageInfo.hasNextPage}
              onNext={handleNextPage}
            />
          </div>
        )}
      </Card>
    </ErrorBoundary>
  );
};

function buildQuery(queryValue: string, statusFilter: string[]): string {
  const queryParts: string[] = [];

  if (queryValue) {
    queryParts.push(`title:*${queryValue}*`);
  }

  if (statusFilter.length > 0) {
    queryParts.push(`status:${statusFilter.join(' OR status:')}`);
  }

  return queryParts.join(' AND ');
}

function getStatusBadge(status: string): 'success' | 'info' | 'attention' | 'warning' {
  switch (status.toUpperCase()) {
    case 'ACTIVE':
      return 'success';
    case 'DRAFT':
      return 'info';
    case 'ARCHIVED':
      return 'warning';
    default:
      return 'attention';
  }
}

export default ProductGrid;
