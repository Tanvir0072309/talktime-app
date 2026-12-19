import { useColorScheme } from 'nativewind';
import { useState, useRef, useEffect } from 'react';
import { Picker } from '@react-native-picker/picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, View, Text, TextInput } from 'react-native';

import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import api from '@/services/discountRequest.service';
import { InputField } from '@/components/ui/InputField';
import { notifyError, notifySuccess } from '@/lib/toast';
import { CommonHeader } from '@/components/common/CommonHeader';
import { DetailSkeleton } from '@/components/feedback/DetailSkeleton';
import { useDiscountRequestRouteBase } from '@/components/discountRequest/useDiscountRequestRouteBase';
import { DiscountRequestDetails, DiscountRequestFormData, InventoryType } from '@/types/discountRequest.types';

export default function EditDiscountRequest() {
  const [formData, setFormData] = useState<DiscountRequestFormData>({
    customerName: '',
    discountId: '',
    inventoryId: '',
    inventoryType: InventoryType.OLD_PHONE,
    originalPrice: '',
    phoneVariantId: '',
    requestedPrice: '',
    storeId: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof DiscountRequestFormData, string>>>({});
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const { accessToken } = useAuth();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { baseHref } = useDiscountRequestRouteBase();

  const inventoryIdRef = useRef<TextInput>(null);
  const customerNameRef = useRef<TextInput>(null);
  const originalPriceRef = useRef<TextInput>(null);
  const requestedPriceRef = useRef<TextInput>(null);
  const phoneVariantIdRef = useRef<TextInput>(null);
  const storeIdRef = useRef<TextInput>(null);
  const discountIdRef = useRef<TextInput>(null);

  useEffect(() => {
    const fetchDiscountRequest = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/discountRequests/${id}`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const request: DiscountRequestDetails = response.data.discountRequest;
        if (request.status !== 'PENDING') {
          notifyError('Only pending discount requests can be edited.', { title: 'Error' });
          router.push(baseHref as any);
          return;
        }
        setFormData({
          customerName: request.customerName || '',
          discountId: request.discountId?.toString() || '',
          inventoryId: request.inventoryId.toString(),
          inventoryType: request.inventoryType,
          originalPrice: request.originalPrice.toString(),
          phoneVariantId: request.phoneVariantId?.toString() || '',
          requestedPrice: request.requestedPrice.toString(),
          storeId: request.storeId.toString(),
        });
      } catch (error: any) {
        notifyError(error, { fallbackMessage: 'Failed to load discount request.', title: 'Error' });
        router.push(baseHref as any);
      } finally {
        setLoading(false);
      }
    };

    if (accessToken && id) {
      fetchDiscountRequest();
    }
  }, [accessToken, id, baseHref, router]);

  const handleInputChange = (key: keyof DiscountRequestFormData, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    setErrors(prev => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validateForm = () => {
    const newErrors: Partial<Record<keyof DiscountRequestFormData, string>> = {};
    if (!formData.inventoryType) newErrors.inventoryType = 'Inventory type is required';
    if (!formData.inventoryId) newErrors.inventoryId = 'Inventory ID is required';
    if (!formData.originalPrice) newErrors.originalPrice = 'Original price is required';
    if (!formData.requestedPrice) newErrors.requestedPrice = 'Requested price is required';
    if (!formData.storeId) newErrors.storeId = 'Store ID is required';
    if (Number(formData.requestedPrice) > Number(formData.originalPrice)) {
      newErrors.requestedPrice = 'Requested price must be less than or equal to original price';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      notifyError('Please fill in all required fields correctly.', { title: 'Validation Error' });
      return;
    }
    try {
      setSubmitLoading(true);
      const payload = {
        customerName: formData.customerName || undefined,
        discountId: formData.discountId ? Number(formData.discountId) : undefined,
        inventoryId: Number(formData.inventoryId),
        inventoryType: formData.inventoryType,
        originalPrice: Number(formData.originalPrice),
        phoneVariantId: formData.phoneVariantId ? Number(formData.phoneVariantId) : undefined,
        requestedPrice: Number(formData.requestedPrice),
        storeId: Number(formData.storeId),
      };
      await api.patch(`/discountRequests/${id}`, payload, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      notifySuccess('Discount Request Updated', 'Discount request updated successfully');
      router.push(`${baseHref}/DiscountRequestProfile?id=${id}` as any);
    } catch (error: any) {
      notifyError(error, { fallbackMessage: 'Failed to update discount request.', title: 'Error' });
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) return <DetailSkeleton />;

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <ScrollView contentContainerStyle={{ padding: 6, paddingBottom: 100 }} keyboardShouldPersistTaps="handled">
        <View className="pt-6 pb-4">
          <CommonHeader title="Edit Discount Request" description="Update the details of the discount request" />
        </View>
        <View className="mx-0 mb-6">
          <View className="bg-white dark:bg-gray-900 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-800 p-6">
            <Text className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Request Information</Text>
            <Text className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Inventory Type</Text>
            <View className="border border-gray-200 dark:border-gray-700 rounded-lg mb-4">
              <Picker
                selectedValue={formData.inventoryType}
                onValueChange={value => handleInputChange('inventoryType', value)}
                style={{ color: isDark ? '#fff' : '#000' }}
              >
                {Object.values(InventoryType).map(type => (
                  <Picker.Item key={type} label={type} value={type} />
                ))}
              </Picker>
            </View>
            {errors.inventoryType && <Text className="text-red-500 mb-2">{errors.inventoryType}</Text>}
            <InputField
              placeholder="Inventory ID"
              value={formData.inventoryId}
              onChangeText={value => handleInputChange('inventoryId', value)}
              keyboardType="numeric"
              required
              ref={inventoryIdRef}
            />
            {errors.inventoryId && <Text className="text-red-500 mb-2">{errors.inventoryId}</Text>}
            <InputField
              placeholder="Phone Variant ID (optional)"
              value={formData.phoneVariantId}
              onChangeText={value => handleInputChange('phoneVariantId', value)}
              keyboardType="numeric"
              ref={phoneVariantIdRef}
            />
            <InputField
              placeholder="Discount ID (optional)"
              value={formData.discountId}
              onChangeText={value => handleInputChange('discountId', value)}
              keyboardType="numeric"
              ref={discountIdRef}
            />
            <InputField
              placeholder="Customer Name"
              value={formData.customerName}
              onChangeText={value => handleInputChange('customerName', value)}
              ref={customerNameRef}
            />
            <InputField
              placeholder="Original Price"
              value={formData.originalPrice}
              onChangeText={value => handleInputChange('originalPrice', value)}
              keyboardType="numeric"
              required
              ref={originalPriceRef}
            />
            {errors.originalPrice && <Text className="text-red-500 mb-2">{errors.originalPrice}</Text>}
            <InputField
              placeholder="Requested Price"
              value={formData.requestedPrice}
              onChangeText={value => handleInputChange('requestedPrice', value)}
              keyboardType="numeric"
              required
              ref={requestedPriceRef}
            />
            {errors.requestedPrice && <Text className="text-red-500 mb-2">{errors.requestedPrice}</Text>}
            <InputField
              placeholder="Store ID"
              value={formData.storeId}
              onChangeText={value => handleInputChange('storeId', value)}
              keyboardType="numeric"
              required
              ref={storeIdRef}
            />
            {errors.storeId && <Text className="text-red-500 mb-2">{errors.storeId}</Text>}
            <Button
              title="Update Discount Request"
              variant="primary"
              size="small"
              onPress={handleSubmit}
              loading={submitLoading}
              disabled={submitLoading}
              icon="check"
              style={{ marginTop: 20 }}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
