import { Page, BlockStack } from '@shopify/polaris';
import { OrderList } from '../components/orders/OrderList';

export default function OrdersPage() {
  return (
    <Page title="Orders" subtitle="View and manage customer orders">
      <BlockStack gap="400">
        <OrderList />
      </BlockStack>
    </Page>
  );
}
