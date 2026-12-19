import React from 'react';
import { Link, Badge, Stack, TextStyle } from '@shopify/polaris';

interface OrderRowProps {
  id: string;
  name: string;
  customerName?: string;
  customerEmail?: string;
  financialStatus?: string;
  fulfillmentStatus?: string;
  totalPrice?: string;
  currencyCode?: string;
  createdAt: string;
  itemCount?: number;
  onView?: (id: string) => void;
  compact?: boolean;
}

export const OrderRow: React.FC<OrderRowProps> = ({
  id,
  name,
  customerName,
  customerEmail,
  financialStatus,
  fulfillmentStatus,
  totalPrice,
  currencyCode = 'USD',
  createdAt,
  itemCount,
  onView,
  compact = false,
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onView) {
      onView(id);
    }
  };

  const formattedDate = new Date(createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const formattedTime = new Date(createdAt).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      style={{
        padding: compact ? '0.75rem' : '1rem',
        borderBottom: '1px solid #e0e0e0',
        cursor: onView ? 'pointer' : 'default',
      }}
      onClick={handleClick}
    >
      <Stack alignment="center" distribution="equalSpacing">
        <Stack.Item fill>
          <Stack vertical spacing="extraTight">
            <Link onClick={handleClick}>
              <TextStyle variation="strong">{name}</TextStyle>
            </Link>

            {(customerName || customerEmail) && (
              <TextStyle variation="subdued">
                {customerName || customerEmail}
              </TextStyle>
            )}

            {!compact && (
              <TextStyle variation="subdued">
                {formattedDate} at {formattedTime}
                {itemCount !== undefined && ` • ${itemCount} items`}
              </TextStyle>
            )}
          </Stack>
        </Stack.Item>

        {!compact && (
          <Stack.Item>
            <Stack spacing="tight" vertical alignment="trailing">
              {totalPrice && (
                <TextStyle variation="strong">
                  {currencyCode} {parseFloat(totalPrice).toFixed(2)}
                </TextStyle>
              )}
            </Stack>
          </Stack.Item>
        )}

        <Stack.Item>
          <Stack spacing="tight" vertical={compact}>
            {financialStatus && (
              <Badge status={getFinancialStatusBadge(financialStatus)}>
                {formatStatus(financialStatus)}
              </Badge>
            )}
            {fulfillmentStatus && (
              <Badge status={getFulfillmentStatusBadge(fulfillmentStatus)}>
                {formatStatus(fulfillmentStatus)}
              </Badge>
            )}
          </Stack>
        </Stack.Item>
      </Stack>
    </div>
  );
};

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

function formatStatus(status: string): string {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export default OrderRow;
