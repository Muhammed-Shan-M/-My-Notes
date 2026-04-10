import { Stack } from 'expo-router';
import { StoreProvider } from '../store';
import NetworkListener from '../components/NetworkListener';

export default function RootLayout() {
  return (
    <StoreProvider>
      <NetworkListener />
      <Stack screenOptions={{ 
        headerStyle: { backgroundColor: '#121212' },
        headerTintColor: '#fff',
        contentStyle: { backgroundColor: '#121212' }
      }}>
        <Stack.Screen name="index" options={{ title: 'My Folders' }} />
        <Stack.Screen name="folder/[id]" options={{ title: 'Links' }} />
      </Stack>
    </StoreProvider>
  );
}
