import { Stack } from 'expo-router';
import { useColorScheme } from 'nativewind';

export default function CampaignsLayout() {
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
      <Stack.Screen name="index" options={{ title: 'Campaigns' }} />
      <Stack.Screen name="AddCampaign" options={{ title: 'Create Campaign' }} />
      <Stack.Screen name="CampaignProfile" options={{ title: 'Campaign Profile' }} />
    </Stack>
  );
}
