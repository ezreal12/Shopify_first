import React, { useState, useCallback } from 'react';
import {
  Card,
  ResourceList,
  ResourceItem,
  Pagination,
  Filters,
  ChoiceList,
  Badge,
  Stack,
  TextStyle,
  EmptyState,
  Button,
} from '@shopify/polaris';
import { useGraphQL } from '../../hooks/useGraphQL';
import { GET_ORDERS } from '../../api/queries/orders';
import { LoadingSpinner } from '../shared/LoadingSpinner';
import { ErrorBoundary } from '../shared/ErrorBoundary';

interface Order {
  id: string;
  name: string;
  email?: string;
  createdAt: string;
  displayFinancialStatus?: string;
  displayFulfillmentStatus?: string;
  currentTotalPriceSet?: {
    shopMoney: {
      amount: string;
      currencyCode: string;
    };
  };
  customer?: {
    displayName: string;
    email?: string;
  };
  lineItems?: {
    edges: Array<{
      node: {
        quantity: number;
      };
    }>;
  };
}

interface OrderListProps {
  onOrderSelect?: (orderId: string) => void;
  showFilters?: boolean;
  pageSize?: number;
}

export const OrderList: React.FC<OrderListProps> = ({
  onOrderSelect,
  showFilters = true,
  pageSize = 25,
}) => {
  const [cursor, setCursor] = useState<string | undefined>();
  const [queryValue, setQueryValue] = useState<string>('');
  const [financialStatusFilter, setFinancialStatusFilter] = useState<string[]>([]);
  const [fulfillmentStatusFilter, setFulfillmentStatusFilter] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const { data, loading, error, refetch } = useGraphQL<{
    orders: {
      edges: Array<{ node: Order; cursor: string }>;
      pageInfo: {
        hasNextPage: boolean;
        hasPreviousPage: boolean;
        startCursor: string;
        endCursor: string;
      };
    };
  }>(GET_ORDERS, {
    first: pageSize,
    after: cursor,
    query: buildQuery(queryValue, financialStatusFilter, fulfillmentStatusFilter),
  });

  const handleQueryValueRemove = useCallback(() => {
    setQueryValue('');
  }, []);

  const handleFinancialStatusFilterChange = useCallback((value: string[]) => {
    setFinancialStatusFilter(value);
  }, []);

  const handleFulfillmentStatusFilterChange = useCallback((value: string[]) => {
    setFulfillmentStatusFilter(value);
  }, []);

  const handleQueryValueChange = useCallback((value: string) => {
    setQueryValue(value);
  }, []);

  const handleFiltersClearAll = useCallback(() => {
    setQueryValue('');
    setFinancialStatusFilter([]);
    setFulfillmentStatusFilter([]);
  }, []);

  const handleNextPage = useCallback(() => {
    if (data?.orders?.pageInfo?.hasNextPage) {
      setCursor(data.orders.pageInfo.endCursor);
    }
  }, [data]);

  const handlePreviousPage = useCallback(() => {
    if (data?.orders?.pageInfo?.hasPreviousPage) {
      setCursor(data.orders.pageInfo.startCursor);
    }
  }, [data]);

  if (loading && !data) {
    return <LoadingSpinner message="Loading orders..." />;
  }

  if (error) {
    return (
      <Card>
        <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
          <p>Error loading orders: {error.message}</p>
          <Button onClick={() => refetch()}>Retry</Button>
        </div>
      </Card>
    );
  }

  const orders = data?.orders?.edges || [];
  const pageInfo = data?.orders?.pageInfo;

  if (orders.length === 0 && !queryValue && financialStatusFilter.length === 0 && fulfillmentStatusFilter.length === 0) {
    return (
      <Card>
        <EmptyState
          heading="No orders found"
          image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
        >
          <p>Your orders will appear here once customers start purchasing.</p>
        </EmptyState>
      </Card>
    );
  }

  const filters = showFilters
    ? [
        {
          key: 'financialStatus',
          label: 'Payment Status',
          filter: (
            <ChoiceList
              title="Financial status"
              titleHidden
              choices={[
                { label: 'Paid', value: 'PAID' },
                { label: 'Pending', value: 'PENDING' },
                { label: 'Refunded', value: 'REFUNDED' },
                { label: 'Partially Paid', value: 'PARTIALLY_PAID' },
              ]}
              selected={financialStatusFilter}
              onChange={handleFinancialStatusFilterChange}
              allowMultiple
            />
          ),
          shortcut: true,
        },
        {
          key: 'fulfillmentStatus',
          label: 'Fulfillment Status',
          filter: (
            <ChoiceList
              title="Fulfillment status"
              titleHidden
              choices={[
                { label: 'Fulfilled', value: 'FULFILLED' },
                { label: 'Unfulfilled', value: 'UNFULFILLED' },
                { label: 'Partially Fulfilled', value: 'PARTIALLY_FULFILLED' },
              ]}
              selected={fulfillmentStatusFilter}
              onChange={handleFulfillmentStatusFilterChange}
              allowMultiple
            />
          ),
          shortcut: true,
        },
      ]
    : [];

  const appliedFilters = [];
  if (financialStatusFilter.length > 0) {
    appliedFilters.push({
      key: 'financialStatus',
      label: `Payment: ${financialStatusFilter.join(', ')}`,
      onRemove: () => setFinancialStatusFilter([]),
    });
  }
  if (fulfillmentStatusFilter.length > 0) {
    appliedFilters.push({
      key: 'fulfillmentStatus',
      label: `Fulfillment: ${fulfillmentStatusFilter.join(', ')}`,
      onRemove: () => setFulfillmentStatusFilter([]),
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
      queryPlaceholder="Search orders..."
    />
  ) : undefined;

  const resourceName = {
    singular: 'order',
    plural: 'orders',
  };

  return (
    <ErrorBoundary>
      <Card>
        <ResourceList
          resourceName={resourceName}
          items={orders.map((o) => o.node)}
          selectedItems={selectedItems}
          onSelectionChange={setSelectedItems}
          filterControl={filterControl}
          loading={loading}
          renderItem={(item: Order) => {
            const {
              id,
              name,
              customer,
              displayFinancialStatus,
              displayFulfillmentStatus,
              currentTotalPriceSet,
              createdAt,
              lineItems,
            } = item;

            const totalPrice = currentTotalPriceSet?.shopMoney?.amount;
            const currencyCode = currentTotalPriceSet?.shopMoney?.currencyCode || 'USD';
            const itemCount = lineItems?.edges?.reduce((sum, edge) => sum + edge.node.quantity, 0) || 0;

            return (
              <ResourceItem
                id={id}
                onClick={() => onOrderSelect?.(id)}
                accessibilityLabel={`View details for ${name}`}
              >
                <Stack>
                  <Stack.Item fill>
                    <Stack vertical spacing="tight">
                      <h3>
                        <TextStyle variation="strong">{name}</TextStyle>
                      </h3>
                      {customer && (
                        <TextStyle variation="subdued">
                          {customer.displayName}
                          {customer.email && ` (${customer.email})`}
                        </TextStyle>
                      )}
                      <TextStyle variation="subdued">
                        {new Date(createdAt).toLocaleDateString()} • {itemCount} items
                      </TextStyle>
                    </Stack>
                  </Stack.Item>
                  <Stack.Item>
                    <Stack vertical spacing="tight" alignment="trailing">
                      {totalPrice && (
                        <TextStyle variation="strong">
                          {currencyCode} {parseFloat(totalPrice).toFixed(2)}
                        </TextStyle>
                      )}
                      <Stack spacing="tight">
                        {displayFinancialStatus && (
                          <Badge status={getFinancialStatusBadge(displayFinancialStatus)}>
                            {displayFinancialStatus}
                          </Badge>
                        )}
                        {displayFulfillmentStatus && (
                          <Badge status={getFulfillmentStatusBadge(displayFulfillmentStatus)}>
                            {displayFulfillmentStatus}
                          </Badge>
                        )}
                      </Stack>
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

function buildQuery(
  queryValue: string,
  financialStatusFilter: string[],
  fulfillmentStatusFilter: string[]
): string {
  const queryParts: string[] = [];

  if (queryValue) {
    queryParts.push(`name:*${queryValue}* OR email:*${queryValue}*`);
  }

  if (financialStatusFilter.length > 0) {
    queryParts.push(`financial_status:${financialStatusFilter.join(' OR financial_status:')}`);
  }

  if (fulfillmentStatusFilter.length > 0) {
    queryParts.push(`fulfillment_status:${fulfillmentStatusFilter.join(' OR fulfillment_status:')}`);
  }

  return queryParts.join(' AND ');
}

function getFinancialStatusBadge(status: string): 'success' | 'info' | 'attention' | 'warning' {
  switch (status.toUpperCase()) {
    case 'PAID':
      return 'success';
    case 'PENDING':
      return 'attention';
    case 'REFUNDED':
      return 'warning';
    case 'PARTIALLY_PAID':
      return 'info';
    default:
      return 'attention';
  }
}

function getFulfillmentStatusBadge(status: string): 'success' | 'info' | 'attention' | 'warning' {
  switch (status.toUpperCase()) {
    case 'FULFILLED':
      return 'success';
    case 'UNFULFILLED':
      return 'attention';
    case 'PARTIALLY_FULFILLED':
      return 'info';
    default:
      return 'attention';
  }
}

export default OrderList;
