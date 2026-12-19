import { Page, BlockStack } from '@shopify/polaris';
import { ProductGrid } from '../components/products/ProductGrid';

export default function ProductsPage() {
  return (
    <Page title="Products" subtitle="Manage your store products">
      <BlockStack gap="400">
        <ProductGrid />
      </BlockStack>
    </Page>
  );
}
