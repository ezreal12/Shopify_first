import React from 'react';
import { Spinner, Stack, TextStyle } from '@shopify/polaris';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  message?: string;
  centered?: boolean;
  fullHeight?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  message = 'Loading...',
  centered = true,
  fullHeight = false,
}) => {
  const content = (
    <Stack vertical spacing="tight" alignment="center">
      <Spinner size={size} />
      {message && (
        <TextStyle variation="subdued">{message}</TextStyle>
      )}
    </Stack>
  );

  if (centered) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '2rem',
          minHeight: fullHeight ? '100vh' : '200px',
        }}
      >
        {content}
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem' }}>
      {content}
    </div>
  );
};

export default LoadingSpinner;
