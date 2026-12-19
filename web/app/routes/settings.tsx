import { Page, BlockStack, Card, Button, TextField, Box } from '@shopify/polaris';
import { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function SettingsPage() {
  const { currentShop, settings } = useApp();
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    storeName: settings?.storeName || currentShop?.name || '',
    email: settings?.email || '',
    enableNotifications: settings?.enableNotifications !== false,
  });

  const handleInputChange = (name: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // TODO: Implement settings save logic
      // await saveSettings(formData);
      console.log('Settings saved:', formData);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Page title="Settings" subtitle="Configure your app settings">
      <BlockStack gap="400">
        <Card>
          <BlockStack gap="300">
            <Box>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold' }}>
                Store Information
              </h3>
            </Box>
            <TextField
              label="Store Name"
              value={formData.storeName}
              onChange={(value) => handleInputChange('storeName', value)}
              disabled
            />
            <TextField
              label="Email"
              type="email"
              value={formData.email}
              onChange={(value) => handleInputChange('email', value)}
              placeholder="contact@store.com"
            />
          </BlockStack>
        </Card>

        <Card>
          <BlockStack gap="300">
            <Box>
              <h3 style={{ fontSize: '16px', fontWeight: 'bold' }}>
                Notifications
              </h3>
            </Box>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="checkbox"
                checked={formData.enableNotifications}
                onChange={(e) =>
                  handleInputChange('enableNotifications', e.target.checked)
                }
              />
              <span>Enable email notifications for new orders</span>
            </div>
          </BlockStack>
        </Card>

        <Button primary onClick={handleSave} loading={isSaving}>
          Save Settings
        </Button>
      </BlockStack>
    </Page>
  );
}
