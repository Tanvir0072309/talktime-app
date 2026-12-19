import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { notifySuccess } from '@/lib/toast';
import { scheduleAfterRender } from '@/utils/scheduleAfterRender';
import { getAppStorageUsage, clearCache } from '@/lib/storageManager';
export default function StorageScreen() {
  const [usage, setUsage] = useState<any>(null);
  const [, setLoading] = useState(false);

  const loadUsage = async () => {
    setLoading(true);
    const data = await getAppStorageUsage();
    setUsage(data);
    setLoading(false);
  };

  useEffect(() => {
    return scheduleAfterRender(() => {
      loadUsage();
    });
  }, []);

  const handleClearCache = async () => {
    await clearCache();
    notifySuccess('Cache cleared');
    loadUsage();
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950 px-6">
      {/* <CommonHeader title="Storage & Data" description="Manage app data usage" showBackButton /> */}
      <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 px-1 uppercase">Storage Usage</Text>
      {usage && (
        <View className="bg-white dark:bg-gray-900 rounded-2xl p-5">
          <Text>Cache: {usage.cacheMB} MB</Text>
          <Text>Documents: {usage.documentsMB} MB</Text>
          <Text className="mt-2 font-semibold">Total: {usage.totalMB} MB</Text>
        </View>
      )}

      <Pressable className="bg-red-500 mt-6 py-4 rounded-xl" onPress={handleClearCache}>
        <Text className="text-white text-center font-semibold">Clear Cache</Text>
      </Pressable>
    </SafeAreaView>
  );
}
