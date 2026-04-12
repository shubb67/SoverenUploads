import { Stack } from 'expo-router';
import { RecordsProvider } from '../context/Recordscontext';

export default function RootLayout() {
  return (
    <RecordsProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: 'Login' }} />
        <Stack.Screen name="(drawer)" options={{ title: 'Drawer', headerShown: false }} />
 <Stack.Screen name="capture" options={{ title: 'Capture' }} />
        <Stack.Screen name="history" options={{ title: 'History' }} />
      </Stack>
    </RecordsProvider>
  );
}