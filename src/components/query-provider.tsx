import { focusManager, onlineManager, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, type PropsWithChildren } from 'react';
import { AppState, Platform } from 'react-native';
import * as Network from 'expo-network';

import { queryClient } from '@/services/query-client';

export function QueryProvider({ children }: PropsWithChildren) {
  useEffect(() => {
    if (Platform.OS === 'web') return;

    const subscription = AppState.addEventListener('change', (state) => {
      focusManager.setFocused(state === 'active');
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    let receivedNetworkEvent = false;
    const subscription = Network.addNetworkStateListener((state) => {
      receivedNetworkEvent = true;
      onlineManager.setOnline(state.isInternetReachable ?? state.isConnected ?? true);
    });

    void Network.getNetworkStateAsync()
      .then((state) => {
        if (!receivedNetworkEvent) {
          onlineManager.setOnline(state.isInternetReachable ?? state.isConnected ?? true);
        }
      })
      .catch((error: unknown) => {
        console.warn('Unable to read the initial network state.', error);
      });

    return () => subscription.remove();
  }, []);

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
