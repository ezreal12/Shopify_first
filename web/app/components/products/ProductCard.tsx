import React from 'react';
import {
  Card,
  Link,
  Stack,
  Badge,
  Thumbnail,
  TextStyle,
  Button,
  ButtonGroup,
  Tooltip,
} from '@shopify/polaris';

interface ProductCardProps {
  id: string;
  title: string;
  status: string;
  price?: string;
  imageUrl?: string;
  inventory?: number;
  vendor?: string;
  productType?: string;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onView?: (id: string) => void;
  showActions?: boolean;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id,
  title,
  status,
  price,
  imageUrl,
  inventory,
  vendor,
  productType,
  onEdit,
  onDelete,
  onDuplicate,
  onView,
  showActions = true,
  compact = false,
}) => {
  const statusBadge = getStatusBadge(status);
  const inventoryStatus = getInventoryStatus(inventory);

  const handleCardClick = () => {
    if (onView) {
      onView(id);
    } else if (onEdit) {
      onEdit(id);
    }
  };

  const cardActions = showActions
    ? [
        {
          content: 'Edit',
          onAction: () => onEdit?.(id),
        },
        {
          content: 'Duplicate',
          onAction: () => onDuplicate?.(id),
        },
      ]
    : undefined;

  return (
    <Card
      sectioned
      actions={cardActions}
    >
      <div
        onClick={handleCardClick}
        style={{ cursor: onView || onEdit ? 'pointer' : 'default' }}
      >
        <Stack spacing="loose" vertical={compact}>
          {imageUrl && (
            <Stack.Item>
              <Thumbnail
                source={imageUrl}
                alt={title}
                size={compact ? 'small' : 'large'}
              />
            </Stack.Item>
          )}

          <Stack.Item fill>
            <Stack vertical spacing="tight">
              <h3>
                <TextStyle variation="strong">{title}</TextStyle>
              </h3>

              {vendor && (
                <TextStyle variation="subdued">
                  by {vendor}
                </TextStyle>
              )}

              {productType && (
                <TextStyle variation="subdued">
                  Type: {productType}
                </TextStyle>
              )}

              <Stack spacing="tight">
                <Badge status={statusBadge}>{status}</Badge>

                {inventory !== undefined && (
                  <Tooltip content={`${inventory} items in stock`}>
                    <Badge status={inventoryStatus}>
                      Stock: {inventory}
                    </Badge>
                  </Tooltip>
                )}
              </Stack>

              {price && (
                <div style={{ marginTop: '0.5rem' }}>
                  <TextStyle variation="strong">
                    ${parseFloat(price).toFixed(2)}
                  </TextStyle>
                </div>
              )}
            </Stack>
          </Stack.Item>
        </Stack>

        {showActions && (onEdit || onDelete || onDuplicate) && (
          <div style={{ marginTop: '1rem' }}>
            <ButtonGroup>
              {onEdit && (
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(id);
                  }}
                >
                  Edit
                </Button>
              )}
              {onDuplicate && (
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDuplicate(id);
                  }}
                >
                  Duplicate
                </Button>
              )}
              {onDelete && (
                <Button
                  destructive
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('Are you sure you want to delete this product?')) {
                      onDelete(id);
                    }
                  }}
                >
                  Delete
                </Button>
              )}
            </ButtonGroup>
          </div>
        )}
      </div>
    </Card>
  );
};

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

function getInventoryStatus(inventory?: number): 'success' | 'attention' | 'critical' {
  if (inventory === undefined) return 'attention';
  if (inventory === 0) return 'critical';
  if (inventory < 10) return 'attention';
  return 'success';
}

export default ProductCard;
