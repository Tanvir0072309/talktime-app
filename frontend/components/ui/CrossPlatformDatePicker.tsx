import React from 'react';
import { useColorScheme } from 'nativewind';
import { Platform, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

interface CrossPlatformDatePickerProps {
  value: Date;
  onDismissWeb?: () => void;
  onChange: (event: unknown, date?: Date) => void;
  display?: 'default' | 'spinner' | 'calendar' | 'clock' | 'compact' | 'inline';
}

const toInputDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/** Renders native DateTimePicker on iOS/Android and an HTML date input on Web. */
export function CrossPlatformDatePicker({ display, onChange, onDismissWeb, value }: CrossPlatformDatePickerProps) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  if (Platform.OS === 'web') {
    return (
      <View className="mt-2 mb-2">
        {React.createElement('input' as any, {
          onChange: (e: { target?: { value?: string } }) => {
            const raw = e?.target?.value;
            if (!raw) {
              onChange(e, undefined);
              onDismissWeb?.();
              return;
            }
            const parsed = new Date(`${raw}T00:00:00`);
            if (!Number.isNaN(parsed.getTime())) {
              onChange(e, parsed);
            }
            onDismissWeb?.();
          },
          style: {
            backgroundColor: isDark ? '#111827' : '#ffffff',
            border: `1px solid ${isDark ? '#374151' : '#d1d5db'}`,
            borderRadius: 10,
            color: isDark ? '#f9fafb' : '#111827',
            fontSize: 14,
            padding: 10,
            width: '100%',
          },
          type: 'date',
          value: toInputDate(value),
        })}
      </View>
    );
  }

  return (
    <DateTimePicker
      value={value}
      mode="date"
      display={display ?? (Platform.OS === 'ios' ? 'inline' : 'default')}
      onChange={onChange as any}
    />
  );
}
