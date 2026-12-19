import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, Text, TextInput, TouchableOpacity, StatusBar, ScrollView, Image, useColorScheme } from 'react-native';

import { set } from '@/lib/storage';
import api from '@/services/auth.service';
import { Button } from '@/components/ui/Button';
import { notifyError, notifySuccess } from '@/lib/toast';
import { signupSchema } from '@/validation/AuthValidation';
import { StoreSelector } from '@/components/common/StoreSelector';

interface SignupForm {
  name: string;
  email: string;
  storeId: string;
  password: string;
  phoneNumber: string;
  confirmPassword: string;
  role: 'EMPLOYEE' | 'ADMIN';
}

const Signup = () => {
  const [form, setForm] = useState<SignupForm>({
    confirmPassword: '',
    email: '',
    name: '',
    password: '',
    phoneNumber: '',
    role: 'EMPLOYEE',
    storeId: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const imgSrc = isDark ? require('@/assets/images/dark-logo.png') : require('@/assets/images/light-logo.png');

  const handleChange = useCallback((field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSelectStore = (storeId: string) => {
    setForm(prev => ({ ...prev, storeId }));
  };

  const handleSignup = async () => {
    try {
      const normalizedForm = {
        ...form,
        email: form.email.trim(),
        name: form.name.trim(),
        phoneNumber: form.phoneNumber.trim(),
      };

      if (normalizedForm.password !== normalizedForm.confirmPassword) {
        notifyError('Passwords do not match.', { title: 'Password Mismatch' });
        return;
      }

      signupSchema.parse(normalizedForm);
      setLoading(true);
      await api.signup({
        email: normalizedForm.email,
        name: normalizedForm.name,
        password: normalizedForm.password,
        phoneNumber: normalizedForm.phoneNumber,
        role: 'EMPLOYEE',
        storeId: Number(normalizedForm.storeId),
      });

      await set('signupEmail', normalizedForm.email);
      notifySuccess('Signup Successful', 'OTP sent to your email.');

      router.push('/auth/verify-signup-otp');
    } catch (error: any) {
      if (error.name === 'ZodError') {
        notifyError(error.errors?.[0]?.message || 'Check your input.', { title: 'Validation Error' });
      } else if (error.response?.status === 409) {
        notifyError(error.response?.data?.message || 'Email or phone already in use.', {
          title: 'Already Registered',
        });
      } else if (error.response?.status === 503) {
        notifyError(error.response?.data?.message || 'Unable to send OTP email. Check SMTP configuration.', {
          title: 'Email Service Error',
        });
      } else {
        notifyError(error, { fallbackMessage: 'Try again later.', title: 'Signup Failed' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 rounded-t-3xl px-6 py-8 bg-white dark:bg-gray-900 shadow-lg border border-gray-100 dark:border-gray-800">
          <View className="flex-row justify-center mb-2">
            <Image source={imgSrc} style={{ height: 180, width: 220 }} resizeMode="contain" />
          </View>

          <Text className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">Create New Account</Text>
          <View className="flex-row mb-6">
            <Text className="text-gray-600 dark:text-gray-300">Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/auth/login')}>
              <Text className="text-primary font-bold underline underline-offset-2">Log In</Text>
            </TouchableOpacity>
          </View>

          {['name', 'email', 'phoneNumber', 'password', 'confirmPassword'].map((field, index) => (
            <View key={index} className="mb-4 relative">
              <View className="flex-row items-center border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-4 bg-gray-50 dark:bg-gray-800">
                <TextInput
                  placeholder={
                    field === 'name'
                      ? 'Full Name'
                      : field === 'email'
                        ? 'Email Address'
                        : field === 'phoneNumber'
                          ? 'Phone Number'
                          : field === 'password'
                            ? 'Password'
                            : 'Confirm Password'
                  }
                  value={form[field as keyof SignupForm]}
                  onChangeText={val => handleChange(field, val)}
                  keyboardType={field === 'phoneNumber' ? 'phone-pad' : field === 'email' ? 'email-address' : 'default'}
                  secureTextEntry={['password', 'confirmPassword'].includes(field) && !showPassword}
                  className="flex-1 text-gray-900 dark:text-white text-base"
                  placeholderTextColor="#9CA3AF"
                />
                {['password', 'confirmPassword'].includes(field) && (
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)} className="absolute right-4">
                    <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color="#9CA3AF" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}

          <View className="mb-6">
            <Text className="text-gray-900 dark:text-white text-base mb-2 font-semibold">Select Store</Text>
            <StoreSelector selectedStoreId={form.storeId} onSelectStore={handleSelectStore} />
          </View>

          <Button
            onPress={handleSignup}
            title="Sign Up"
            variant="primary"
            size="medium"
            loading={loading}
            style={{ marginBottom: 16 }}
          />

          <TouchableOpacity onPress={() => router.push('/auth/login')} className="mt-4">
            <Text className="text-center text-primary text-sm font-medium">Back to Login</Text>
          </TouchableOpacity>

          <Text className="text-gray-600 dark:text-gray-300 text-center text-sm mt-4 mb-10">
            By clicking "Sign Up" you agree to Talktime's Terms of Use and Privacy Policy.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Signup;
