import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ErrorBoundary} from './src/components/ErrorBoundary';
import {AppNavigator} from './src/navigation/AppNavigator';
import {useNotifications} from './src/hooks/useNotifications';
import {initIAP, endIAPConnection} from './src/services/subscriptionService';

function NotificationManager() {
  useNotifications();
  return null;
}

function IAPManager() {
  useEffect(() => {
    initIAP();
    return () => endIAPConnection();
  }, []);
  return null;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <StatusBar barStyle="light-content" backgroundColor="#0A1628" />
        <NotificationManager />
        <IAPManager />
        <AppNavigator />
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
