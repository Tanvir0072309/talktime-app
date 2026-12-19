import { Stack } from 'expo-router';
import { useColorScheme } from 'nativewind';

export default function TemplatesLayout() {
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
      <Stack.Screen name="index" options={{ title: 'Templates' }} />
      <Stack.Screen name="AddTemplate" options={{ title: 'Create Template' }} />
      <Stack.Screen name="TemplateProfile" options={{ title: 'Template Profile' }} />
    </Stack>
  );
}
