import '../global.css';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useEffect } from 'react';
import { initDatabase } from '../services/database';

export default function RootLayout() {
  useEffect(() => {
    initDatabase();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="party-detail" />
        <Stack.Screen name="add-party" />
        <Stack.Screen name="edit-party" />
        <Stack.Screen name="add-order" />
      </Stack>
    </GestureHandlerRootView>
  );
}
