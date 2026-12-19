import React, { ReactNode } from 'react';
import { Page, Layout, Navigation, TopBar, Frame } from '@shopify/polaris';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface MainLayoutProps {
  title: string;
  children: ReactNode;
  primaryAction?: {
    content: string;
    onAction: () => void;
    loading?: boolean;
    disabled?: boolean;
  };
  secondaryActions?: Array<{
    content: string;
    onAction: () => void;
    disabled?: boolean;
  }>;
  fullWidth?: boolean;
  narrowWidth?: boolean;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  title,
  children,
  primaryAction,
  secondaryActions,
  fullWidth = false,
  narrowWidth = false,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileNavigationActive, setMobileNavigationActive] = React.useState(false);
  const [userMenuActive, setUserMenuActive] = React.useState(false);

  if (!isAuthenticated) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
      }}>
        <p>Loading authentication...</p>
      </div>
    );
  }

  const toggleMobileNavigationActive = () => {
    setMobileNavigationActive((active) => !active);
  };

  const toggleUserMenuActive = () => {
    setUserMenuActive((active) => !active);
  };

  const userMenuActions = [
    {
      items: [
        {
          content: 'Settings',
          onAction: () => {
            navigate('/settings');
            setUserMenuActive(false);
          },
        },
        {
          content: 'Logout',
          onAction: () => {
            logout();
            setUserMenuActive(false);
          },
        },
      ],
    },
  ];

  const topBarMarkup = (
    <TopBar
      showNavigationToggle
      userMenu={
        <TopBar.UserMenu
          actions={userMenuActions}
          name={user?.shop || 'Store'}
          detail={user?.email}
          initials={user?.shop?.charAt(0).toUpperCase() || 'S'}
          open={userMenuActive}
          onToggle={toggleUserMenuActive}
        />
      }
      onNavigationToggle={toggleMobileNavigationActive}
    />
  );

  const navigationMarkup = (
    <Navigation location="/">
      <Navigation.Section
        items={[
          {
            url: '/',
            label: 'Dashboard',
            icon: () => <span>📊</span>,
            onClick: () => navigate('/'),
          },
          {
            url: '/products',
            label: 'Products',
            icon: () => <span>📦</span>,
            onClick: () => navigate('/products'),
          },
          {
            url: '/orders',
            label: 'Orders',
            icon: () => <span>🛒</span>,
            onClick: () => navigate('/orders'),
          },
          {
            url: '/customers',
            label: 'Customers',
            icon: () => <span>👥</span>,
            onClick: () => navigate('/customers'),
          },
          {
            url: '/analytics',
            label: 'Analytics',
            icon: () => <span>📈</span>,
            onClick: () => navigate('/analytics'),
          },
        ]}
      />
      <Navigation.Section
        title="Settings"
        items={[
          {
            url: '/settings',
            label: 'Store Settings',
            icon: () => <span>⚙️</span>,
            onClick: () => navigate('/settings'),
          },
          {
            url: '/gdpr',
            label: 'GDPR Compliance',
            icon: () => <span>🔒</span>,
            onClick: () => navigate('/gdpr'),
          },
        ]}
      />
    </Navigation>
  );

  return (
    <Frame
      topBar={topBarMarkup}
      navigation={navigationMarkup}
      showMobileNavigation={mobileNavigationActive}
      onNavigationDismiss={toggleMobileNavigationActive}
    >
      <Page
        title={title}
        primaryAction={primaryAction}
        secondaryActions={secondaryActions}
        fullWidth={fullWidth}
        narrowWidth={narrowWidth}
      >
        <Layout>
          <Layout.Section>
            {children}
          </Layout.Section>
        </Layout>
      </Page>
    </Frame>
  );
};

export default MainLayout;
