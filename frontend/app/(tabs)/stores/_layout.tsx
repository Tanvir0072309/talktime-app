import { Stack } from 'expo-router';
import { useColorScheme } from 'nativewind';

export const unstable_settings = {
  initialRouteName: 'index',
  tabBarVisible: false,
};

export default function StoreLayout() {
  const { colorScheme } = useColorScheme();

  return (
    <Stack
      screenOptions={{
        contentStyle: {
          backgroundColor: colorScheme === 'dark' ? '#020617' : '#f9fafb',
        },
        headerShown: true,
        headerStyle: {
          backgroundColor: colorScheme === 'dark' ? '#0f172a' : '#f9fafb',
        },
        headerTintColor: colorScheme === 'dark' ? '#fff' : '#111827',
        headerTitleAlign: 'left',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Active Stores' }} />
      <Stack.Screen name="AddStore" options={{ title: 'Add Store' }} />
      <Stack.Screen name="EditStoreProfile" options={{ title: 'Edit Store Profile' }} />
      <Stack.Screen name="StoreProfile" options={{ title: 'Store Profile' }} />
      <Stack.Screen name="DeactivatedStores" options={{ title: 'Deactivated Stores' }} />
      <Stack.Screen name="StoreUsers" options={{ title: 'Store Users' }} />
    </Stack>
  );
}
