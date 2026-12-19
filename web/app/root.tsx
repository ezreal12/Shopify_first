import '@shopify/polaris/build/esm/styles.css';
import './styles/globals.css';
import { AppProvider as PolarisAppProvider } from '@shopify/polaris';
import { SimpleLayout } from './components/SimpleLayout';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import Dashboard from './routes/_index';

export default function Root() {
  return (
    <PolarisAppProvider i18n={{}}>
      <AuthProvider>
        <AppProvider>
          <SimpleLayout>
            <Dashboard />
          </SimpleLayout>
        </AppProvider>
      </AuthProvider>
    </PolarisAppProvider>
  );
}
