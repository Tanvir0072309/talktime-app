import { useState, useCallback } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { View, Text, ScrollView, Image, RefreshControl } from 'react-native';

import { notifyError } from '@/lib/toast';
import api from '@/services/users.service';
import { useAuth } from '@/context/AuthContext';
import { DetailSkeleton } from '@/components/feedback/DetailSkeleton';

import { useEventCallback } from '../../../hooks/useEventCallback';
const InfoRow = ({ icon, label, value }: { label: string; value: string | number; icon?: string }) => (
  <View className="flex-row items-center py-4 border-b border-gray-100 dark:border-gray-800 last:border-0">
    <View className="w-8 items-center mr-3">
      {icon && <FontAwesome name={icon as any} size={16} color="#9CA3AF" />}
    </View>
    <View>
      <Text className="text-xs text-gray-500 dark:text-gray-400 mb-0.5 uppercase tracking-wider">{label}</Text>
      <Text className="text-base font-medium text-gray-900 dark:text-white">{value}</Text>
    </View>
  </View>
);
// Define the User Interface based on your API response
interface UserProfile {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  createdAt: string;
  phoneNumber: string;
  city: string | null;
  state: string | null;
  address: string | null;
  pinCode: string | null;
  dateOfBirth: string | null;
  profilePicture: string | null;
  role: 'EMPLOYEE' | 'ADMIN' | 'STORE_MANAGER';
  store: {
    id: number;
    name: string;
  };
}

export default function ProfileScreen() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { accessToken, logout } = useAuth();
  const router = useRouter();

  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/users/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      setUser(response.data.user);
    } catch (error: any) {
      console.error('Profile Fetch Error:', error);
      notifyError(error, { fallbackMessage: 'Could not fetch user data', title: 'Error loading profile' });
      if (error.response?.status === 401) {
        logout();
        router.replace('/auth/login');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchUserProfileEvent = useEventCallback((...args: Parameters<typeof fetchUserProfile>) =>
    fetchUserProfile(...args),
  );
  useFocusEffect(
    useCallback(() => {
      fetchUserProfileEvent();
    }, [fetchUserProfileEvent]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchUserProfile();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not provided';
    return new Date(dateString).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (loading) return <DetailSkeleton />;

  if (!user) return null;

  return (
    <ScrollView
      className="flex-1 bg-gray-50 dark:bg-gray-950"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8B5CF6" />}
    >
      {/* <CommonHeader
        title="My Profile"
        // description="View and edit your profile information"
        showBackButton
        // rightActionIcon="pencil"
        onRightActionPress={() => router.push('/(tabs)/settings/edit-profile')}
      /> */}
      {/* Header Card */}
      <View className="bg-white dark:bg-gray-900 pb-8 pt-6 mb-6 rounded-b-3xl shadow-sm border-b border-gray-100 dark:border-gray-800 items-center">
        <View className="relative">
          {user.profilePicture ? (
            <Image
              source={{ uri: user.profilePicture }}
              className="w-28 h-28 rounded-full border-4 border-white dark:border-gray-800 shadow-lg"
            />
          ) : (
            <View className="w-28 h-28 rounded-full bg-blue-100 dark:bg-blue-900 items-center justify-center border-4 border-white dark:border-gray-800 shadow-lg">
              <FontAwesome name="user" size={48} color="#8B5CF6" />
            </View>
          )}
          <View
            className={`absolute bottom-1 right-1 w-6 h-6 rounded-full border-2 border-white dark:border-gray-900 ${
              user.isActive ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
        </View>

        <Text className="text-2xl font-bold text-gray-900 dark:text-white mt-4">{user.name}</Text>
        <Text className="text-sm font-semibold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 px-3 py-1 rounded-full mt-2">
          {user.role.replace('_', ' ')}
        </Text>
      </View>

      {/* Contact Info */}
      <View className="px-6 mb-6">
        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 px-1 uppercase">Contact Details</Text>
        <View className="bg-white dark:bg-gray-900 rounded-2xl px-4 shadow-sm">
          <InfoRow label="Email" value={user.email} icon="envelope" />
          <InfoRow label="Phone" value={user.phoneNumber} icon="phone" />
        </View>
      </View>

      {/* Personal Info */}
      <View className="px-6 mb-6">
        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 px-1 uppercase">Personal Info</Text>
        <View className="bg-white dark:bg-gray-900 rounded-2xl px-4 shadow-sm">
          <InfoRow label="Date of Birth" value={formatDate(user.dateOfBirth)} icon="birthday-cake" />
          <InfoRow label="Address" value={user.address || 'N/A'} icon="map-marker" />
          <InfoRow label="City & State" value={`${user.city || '-'}, ${user.state || '-'}`} icon="building" />
          <InfoRow label="Pin Code" value={user.pinCode || 'N/A'} icon="map-pin" />
        </View>
      </View>

      {/* Store Info */}
      <View className="px-6 mb-8">
        <Text className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-3 px-1 uppercase">Store Assignment</Text>
        <View className="bg-white dark:bg-gray-900 rounded-2xl px-4 shadow-sm">
          <InfoRow label="Store Name" value={user.store?.name || 'Unassigned'} icon="shopping-bag" />
          <InfoRow label="Store ID" value={`#${user.store?.id || '---'}`} icon="tag" />
          <InfoRow label="Joined On" value={formatDate(user.createdAt)} icon="calendar" />
        </View>
      </View>
    </ScrollView>
  );
}
