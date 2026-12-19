import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, TextInput, TouchableOpacity, StatusBar, Image, useColorScheme } from 'react-native';

import { set } from '@/lib/storage';
import api from '@/services/auth.service';
import { Button } from '@/components/ui/Button';
import { notifyError, notifySuccess } from '@/lib/toast';
import { forgotPasswordSchema } from '@/validation/AuthValidation';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const imgSrc = isDark ? require('@/assets/images/dark-logo.png') : require('@/assets/images/light-logo.png');

  const handleForgotPassword = async () => {
    try {
      const trimmedEmail = email.trim();
      forgotPasswordSchema.parse({ email: trimmedEmail });
      setLoading(true);

      await api.forgotPassword(trimmedEmail);

      notifySuccess('Email Sent', 'Please check your email for the OTP to reset your password.');

      await set('forgotPasswordEmail', trimmedEmail);
      router.push('/auth/verify-forgot-password-otp');
    } catch (error: any) {
      if (error.name === 'ZodError') {
        notifyError(error.errors?.[0]?.message || 'Enter a valid email address.', {
          title: 'Validation Error',
        });
      } else if (error.response?.status === 404) {
        notifyError('No account found with this email address.', { title: 'Email Not Found' });
      } else if (error.response?.status === 429) {
        notifyError('Please try again later.', { title: 'Too Many Requests' });
      } else {
        notifyError(error, {
          fallbackMessage: 'Unable to send reset email. Please check email configuration.',
          title: 'Error',
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <View className="flex-1 rounded-t-3xl px-6 py-8 bg-white dark:bg-gray-900 shadow-lg border border-gray-100 dark:border-gray-800">
        <View className="flex-row justify-center mb-2">
          <Image source={imgSrc} style={{ height: 180, width: 220 }} resizeMode="contain" />
        </View>

        <View className="mb-8">
          <Text className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Forgot Password</Text>
          <View className="flex-row">
            <Text className="text-gray-600 dark:text-gray-300">Remember Password? </Text>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text className="text-primary font-medium underline underline-offset-2">Log In</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="mb-4">
          <View className="flex-row items-center border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-4 bg-gray-50 dark:bg-gray-800">
            <Ionicons name="mail-outline" size={20} color="#6B7280" />
            <TextInput
              className="flex-1 text-gray-900 dark:text-white text-base ml-3"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>

        <Button
          onPress={handleForgotPassword}
          style={{ marginBottom: 24 }}
          title="Forgot Password"
          size="medium"
          variant="primary"
          loading={loading}
        />
      </View>
    </SafeAreaView>
  );
};

export default ForgotPassword;
