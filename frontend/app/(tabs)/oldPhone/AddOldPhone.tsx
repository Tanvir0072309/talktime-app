import { router } from 'expo-router';
import { ScrollView, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import api from '@/services/oldPhone.service';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { notifyError, notifySuccess } from '@/lib/toast';
import { useWizard, StepConfig } from '@/components/wizard/useWizard';
import { toApiPayload, type OldPhoneFormData as FormData } from '@/types/oldPhone.types';

// STEP COMPONENTS (presentational; no router hooks inside)
import PriceStep from '@/components/oldPhone/PriceForm';
import Form1Step from '@/components/oldPhone/cashifyForm1';
import Form2Step from '@/components/oldPhone/cashifyForm2';
import Form3Step from '@/components/oldPhone/cashifyForm3';
import Form4Step from '@/components/oldPhone/cashifyForm4';
import BasicInfoStep from '@/components/oldPhone/BasicInfoStep';
import AccessoriesStep from '@/components/oldPhone/AccessoriesForm';

const initialForm: FormData = {
  accessories: undefined,
  brand: '',
  cashifyForm1: undefined,
  cashifyForm2: undefined,
  cashifyForm3: undefined,
  cashifyForm4: undefined,
  model: '',
  photos: [],
  storeId: '',
  // optional fields you were using:
  basePrice: '',
  cashifyPrice: '',
  color: '',
  condition: '',
  customerId: '',
  imei: '',
  paymentProof: '',
  purchaseReceipt: '',
  ram: '',
  storage: '',
};

// --- helpers: validation ---
const isBlank = (v?: string | number | null) => !String(v ?? '').trim();
const is15DigitIMEI = (v?: string) => !!v && /^[0-9]{15}$/.test(v);

export default function AddOldPhone() {
  const { accessToken } = useAuth();

  // step validations (keep simple + explicit)
  const steps: StepConfig<FormData>[] = [
    {
      id: 'basic',
      render: ({ setField, value }) => <BasicInfoStep value={value} setField={setField} />,
      title: 'Device Information',
      validate: v => {
        const errs: string[] = [];
        if (!is15DigitIMEI(v.imei)) errs.push('IMEI must be a 15-digit number');
        // if (isBlank(v.brand)) errs.push('Brand is required');
        // if (isBlank(v.model)) errs.push('Model is required');
        if (isBlank(v.storeId)) errs.push('Store ID is required');
        return errs;
      },
    },
    {
      id: 'form1',
      render: ({ setField, value }) => <Form1Step value={value} setField={setField} />,
      title: 'Device Specification',
      validate: v => {
        const errs: string[] = [];
        const c1: any = v.cashifyForm1;
        if (!c1 || isBlank(c1.brand)) errs.push('Select a brand in Device Specification');
        if (!c1 || isBlank(c1.series)) errs.push('Select or enter a model in Device Specification');
        if (!c1 || isBlank(c1.color)) errs.push('Select a color in Device Specification');
        if (!c1 || isBlank(c1?.variant?.ram) || isBlank(c1?.variant?.storage)) {
          errs.push('Select RAM/Storage in Device Specification');
        }
        return errs;
      },
    },
    {
      id: 'form2',
      render: ({ setField, value }) => <Form2Step value={value} setField={setField} />,
      title: 'Core Functionality',
      validate: () => [],
    },
    {
      id: 'form3',
      render: ({ setField, value }) => <Form3Step value={value} setField={setField} />,
      title: 'Device Condition',
      validate: () => [],
    },
    {
      id: 'form4',
      render: ({ setField, value }) => (
        <Form4Step value={value} setField={(field, value) => setField(field as keyof FormData, value)} />
      ),
      title: 'Functional Assessment',
      validate: () => [],
    },
    {
      id: 'accessories',
      render: ({ setField, value }) => <AccessoriesStep value={value} setField={setField} />,
      title: 'Accessories & Packaging',
      validate: () => [],
    },
    {
      id: 'price',
      render: ({ setField, value }) => <PriceStep value={value} setField={setField} />,
      title: 'Cashify Price',
      validate: () => [],
    },
  ];

  const onSubmit = async (payload: FormData) => {
    try {
      const body = {
        ...toApiPayload(payload),
        accessories: payload.accessories || undefined,
        cashifyForm1: payload.cashifyForm1 || undefined,
        cashifyForm2: payload.cashifyForm2 || undefined,
        cashifyForm3: payload.cashifyForm3 || undefined,
        cashifyForm4: payload.cashifyForm4 || undefined,
      };
      console.log('Submitting old phone:', body);

      const res = await api.post('/oldPhones/add', body, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      notifySuccess('Added', res.data?.message ?? 'Saved successfully');
      router.push('/(tabs)/oldPhone');
    } catch (err: any) {
      const serverMsg = err?.response?.data?.message;
      notifyError(serverMsg || err?.message || 'Something went wrong while saving', { title: 'Submit failed' });
    }
  };

  const wizard = useWizard<FormData>(steps, initialForm, onSubmit);
  const totalSteps = wizard.steps.length;
  const currentStep = wizard.index + 1;

  const goNext = async () => {
    const result = await wizard.next();
    if (result && !result.ok) {
      notifyError(result.errors.join('\n'), { title: 'Validation Error' });
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 dark:bg-gray-900">
      <SafeAreaView className="flex-1">
        <View className="relative px-6 pb-4">
          <Text className="text-lg text-gray-600 dark:text-gray-400 text-center mt-2">
            Step {currentStep} of {totalSteps}
          </Text>
        </View>

        {/* Active step (presentational; no nav hooks inside) */}
        {wizard.step.render({ setField: wizard.setField, value: wizard.data })}

        <View className="mx-6 mb-8 flex-row justify-between">
          {wizard.index > 0 && (
            <Button title="Back" variant="disabled" size="small" onPress={wizard.back} disabled={wizard.loading} />
          )}
          <Button
            title={currentStep < totalSteps ? 'Next' : wizard.loading ? 'Saving…' : 'Add Phone'}
            variant="success"
            size="small"
            onPress={goNext}
            disabled={wizard.loading}
          />
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}
