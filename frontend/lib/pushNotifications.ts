import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';

export async function setNotificationHandler(handler: any): Promise<void> {
  if (isRunningInExpoGo()) return;
  try {
    const Notifications = await import('expo-notifications');
    Notifications.setNotificationHandler(handler);
  } catch (error) {
    if (__DEV__) {
      console.log('Failed to set notification handler:', error);
    }
  }
}

export const registerForPushToken = async (): Promise<string | null> => {
  if (Constants.appOwnership === 'expo') {
    if (__DEV__) {
      console.log('Skipping push token registration in Expo Go. Use a development build for remote push.');
    }
    return null;
  }

  try {
    const Notifications = await import('expo-notifications');
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') return null;

    const projectId = Constants.expoConfig?.extra?.eas?.projectId || (Constants as any)?.easConfig?.projectId;

    const tokenData = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    return tokenData?.data || null;
  } catch {
    return null;
  }
};

export const getNotificationPlatform = () => Platform.OS;
