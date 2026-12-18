import { useColorScheme } from 'nativewind';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import type { InAppNotification } from '@/types/crm/notification.types';

import { useAuth } from '@/context/AuthContext';
import { notifyError, notifySuccess } from '@/lib/toast';
import { CrmEmptyState } from '@/components/crm/CrmEmptyState';
import { CrmIndexHeader } from '@/components/crm/CrmIndexHeader';
import { scheduleAfterRender } from '@/utils/scheduleAfterRender';
import { ListSkeleton } from '@/components/feedback/ListSkeleton';
import notificationsService from '@/services/crm/notifications.service';

import { useEventCallback } from '../../../../hooks/useEventCallback';

export default function SalesNotificationsScreen() {
  const { accessToken } = useAuth();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [items, setItems] = useState<InAppNotification[]>([]);
  const [readFilter, setReadFilter] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const res = await notificationsService.list<any>({ limit: 50, page: 1 }, { accessToken });
      setItems((res.data?.data?.items || []) as InAppNotification[]);
    } catch (error) {
      notifyError(error, { title: 'Failed to load notifications' });
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const loadEvent = useEventCallback((...args: Parameters<typeof load>) => load(...args));
  useEffect(() => {
    return scheduleAfterRender(() => {
      loadEvent();
    });
  }, [accessToken, loadEvent]);

  const markRead = async (id: number) => {
    if (!accessToken) return;
    try {
      await notificationsService.markRead(id, { accessToken });
      setItems(prev => prev.map(i => (i.id === id ? { ...i, read: true } : i)));
    } catch (error) {
      notifyError(error, { title: 'Failed to mark read' });
    }
  };

  const markAll = async () => {
    if (!accessToken) return;
    try {
      await notificationsService.markAllRead({ accessToken });
      setItems(prev => prev.map(i => ({ ...i, read: true })));
      notifySuccess('All notifications marked read');
    } catch (error) {
      notifyError(error, { title: 'Failed to mark all read' });
    }
  };

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return items.filter(item => {
      if (readFilter === 'UNREAD' && item.read) return false;
      if (readFilter === 'READ' && !item.read) return false;

      if (!normalizedSearch) return true;

      const haystack = [item.title, item.message, item.type, item.entity].filter(Boolean).join(' ').toLowerCase();

      return haystack.includes(normalizedSearch);
    });
  }, [items, readFilter, search]);

  return (
    <View className="flex-1 bg-gray-50 dark:bg-gray-950">
      <CrmIndexHeader
        addAction={{
          button: {
            disabled: true,
            icon: 'plus',
            onPress: () => {},
            title: 'Add',
          },
        }}
        importAction={{
          button: {
            disabled: true,
            icon: 'upload',
            onPress: () => {},
            title: 'Import',
          },
        }}
        exportAction={{
          button: {
            disabled: false,
            icon: 'check',
            onPress: markAll,
            title: 'Mark All',
            variant: 'success',
          },
        }}
        search={search}
        onSearchChange={setSearch}
        placeholder="Search by title, message, type, or entity"
        isDark={isDark}
        filterSlot={
          <View className="mx-4 mb-3 flex-row">
            {(['ALL', 'UNREAD', 'READ'] as const).map(option => (
              <Pressable
                key={option}
                onPress={() => setReadFilter(option)}
                className={`mr-2 rounded-lg px-4 py-3 ${readFilter === option ? 'bg-violet-600' : 'bg-gray-200 dark:bg-gray-800'}`}
              >
                <Text
                  className={`${readFilter === option ? 'text-white' : 'text-gray-800 dark:text-gray-200'} text-xs font-semibold`}
                >
                  {option}
                </Text>
              </Pressable>
            ))}
          </View>
        }
      />
      <ScrollView className="px-4" contentContainerStyle={{ paddingBottom: 120 }}>
        {loading ? (
          <ListSkeleton rows={5} />
        ) : filteredItems.length === 0 ? (
          <CrmEmptyState
            icon="notifications-none"
            title="No Notifications"
            description="You are all caught up. New CRM reminders and updates will appear here."
          />
        ) : (
          filteredItems.map(item => (
            <Pressable
              key={item.id}
              onPress={() => markRead(item.id)}
              className={`rounded-xl p-4 border mb-3 ${item.read ? 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800' : 'bg-violet-50 dark:bg-violet-950/30 border-violet-200 dark:border-violet-800'}`}
            >
              <Text className="text-sm font-semibold text-gray-900 dark:text-white">{item.title}</Text>
              <Text className="text-sm text-gray-600 dark:text-gray-300 mt-1">{item.message}</Text>
              <Text className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {new Date(item.createdAt).toLocaleString()}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}
