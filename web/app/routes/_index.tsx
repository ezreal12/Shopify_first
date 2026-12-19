import { Page, Grid, Card, BlockStack, Button, Box } from '@shopify/polaris';

const features = [
  {
    title: 'Products',
    description: 'Manage your store products',
    href: '#/products',
    icon: '📦',
  },
  {
    title: 'Orders',
    description: 'View and manage customer orders',
    href: '#/orders',
    icon: '📋',
  },
  {
    title: 'Settings',
    description: 'Configure app settings',
    href: '#/settings',
    icon: '⚙️',
  },
];

export default function Dashboard() {
  return (
    <Page title="Dashboard">
      <BlockStack gap="400">
        <Card>
          <BlockStack gap="300">
            <Box>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>
                Welcome to Shopify First! 🎉
              </h2>
              <p>
                This is your dashboard. Use the navigation below to manage your store.
              </p>
            </Box>
          </BlockStack>
        </Card>

        <Grid columns={{ xs: 1, sm: 3 }}>
          {features.map((feature, idx) => (
            <Card key={idx}>
              <BlockStack gap="200">
                <Box>
                  <div style={{ fontSize: '40px', marginBottom: '8px' }}>
                    {feature.icon}
                  </div>
                  <h3 style={{ fontSize: '16px', fontWeight: 'bold' }}>
                    {feature.title}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#666' }}>
                    {feature.description}
                  </p>
                </Box>
                <Button
                  primary
                  fullWidth
                  onClick={() => {
                    window.location.hash = feature.href;
                  }}
                >
                  Go to {feature.title}
                </Button>
              </BlockStack>
            </Card>
          ))}
        </Grid>
      </BlockStack>
    </Page>
  );
}
