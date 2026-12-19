import { Stack } from 'expo-router';
import { useColorScheme } from 'nativewind';

export const unstable_settings = {
  initialRouteName: 'index',
  tabBarVisible: false,
};

export default function UsersLayout() {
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
      <Stack.Screen name="index" options={{ title: 'Active Users' }} />
      <Stack.Screen name="AddUser" options={{ title: 'Add User' }} />
      <Stack.Screen name="UserProfile" options={{ title: 'User Profile' }} />
      <Stack.Screen name="EditUserProfile" options={{ title: 'Edit User Profile' }} />
      <Stack.Screen name="DeactivatedUsers" options={{ title: 'Deactivated Users' }} />
    </Stack>
  );
}
