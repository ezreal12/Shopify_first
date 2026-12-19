import React, { createContext, useContext, ReactNode, useState, useCallback } from 'react';

type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface Notification {
  type: NotificationType;
  message: string;
  id: string;
}

interface AppSettings {
  theme?: 'light' | 'dark';
  locale?: string;
  currency?: string;
  timezone?: string;
  [key: string]: any;
}

interface AppContextType {
  currentShop: string | null;
  appSettings: AppSettings;
  notification: Notification | null;
  setCurrentShop: (shop: string | null) => void;
  setAppSettings: (settings: AppSettings) => void;
  updateAppSettings: (updates: Partial<AppSettings>) => void;
  showNotification: (type: NotificationType, message: string, duration?: number) => void;
  clearNotification: () => void;
}

const APP_SHOP_KEY = 'shopify_current_shop';
const APP_SETTINGS_KEY = 'shopify_app_settings';
const DEFAULT_NOTIFICATION_DURATION = 3000;

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [currentShop, setCurrentShopState] = useState<string | null>(() => {
    try {
      return localStorage.getItem(APP_SHOP_KEY);
    } catch {
      return null;
    }
  });

  const [appSettings, setAppSettingsState] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(APP_SETTINGS_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [notification, setNotification] = useState<Notification | null>(null);

  const setCurrentShop = useCallback((shop: string | null) => {
    setCurrentShopState(shop);
    if (shop) {
      try {
        localStorage.setItem(APP_SHOP_KEY, shop);
      } catch (err) {
        console.error('Failed to save shop to localStorage:', err);
      }
    } else {
      localStorage.removeItem(APP_SHOP_KEY);
    }
  }, []);

  const setAppSettings = useCallback((settings: AppSettings) => {
    setAppSettingsState(settings);
    try {
      localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(settings));
    } catch (err) {
      console.error('Failed to save settings to localStorage:', err);
    }
  }, []);

  const updateAppSettings = useCallback((updates: Partial<AppSettings>) => {
    setAppSettingsState((prev) => {
      const newSettings = { ...prev, ...updates };
      try {
        localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(newSettings));
      } catch (err) {
        console.error('Failed to save settings to localStorage:', err);
      }
      return newSettings;
    });
  }, []);

  const showNotification = useCallback(
    (type: NotificationType, message: string, duration: number = DEFAULT_NOTIFICATION_DURATION) => {
      const id = `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newNotification: Notification = { type, message, id };
      setNotification(newNotification);

      if (duration > 0) {
        setTimeout(() => {
          setNotification((current) => (current?.id === id ? null : current));
        }, duration);
      }
    },
    []
  );

  const clearNotification = useCallback(() => {
    setNotification(null);
  }, []);

  const value: AppContextType = {
    currentShop,
    appSettings,
    notification,
    setCurrentShop,
    setAppSettings,
    updateAppSettings,
    showNotification,
    clearNotification,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export type { AppSettings, Notification, NotificationType, AppContextType };
