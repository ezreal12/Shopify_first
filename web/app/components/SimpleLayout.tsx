import React, { ReactNode } from 'react';
import { Frame } from '@shopify/polaris';

interface SimpleLayoutProps {
  children: ReactNode;
}

export const SimpleLayout: React.FC<SimpleLayoutProps> = ({ children }) => {
  return <Frame>{children}</Frame>;
};
